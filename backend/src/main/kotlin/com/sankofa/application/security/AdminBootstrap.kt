package com.sankofa.application.security

import com.sankofa.domain.dao.UserDao
import io.quarkus.runtime.LaunchMode
import io.quarkus.runtime.StartupEvent
import jakarta.enterprise.context.ApplicationScoped
import jakarta.enterprise.event.Observes
import jakarta.transaction.Transactional
import org.eclipse.microprofile.config.inject.ConfigProperty
import org.jboss.logging.Logger
import java.security.SecureRandom
import java.util.Base64
import java.util.Optional

/**
 * Au démarrage :
 * 1. chiffre les anciens mots de passe encore stockés en clair ;
 * 2. configure le compte administrateur à partir des variables d'environnement
 *    SANKOFA_ADMIN_EMAIL / SANKOFA_ADMIN_PASSWORD ;
 * 3. en production, bloque le mot de passe de démonstration « admin123 ».
 */
@ApplicationScoped
class AdminBootstrap(
    private val userDao: UserDao,
    private val hasher: PasswordHasher,
    @ConfigProperty(name = "sankofa.admin.email") private val adminEmail: Optional<String>,
    @ConfigProperty(name = "sankofa.admin.password") private val adminPassword: Optional<String>
) {
    private val log = Logger.getLogger(AdminBootstrap::class.java)

    @Transactional
    fun onStart(@Observes event: StartupEvent) {
        var migrated = 0
        userDao.listAll().forEach { user ->
            if (!hasher.isHashed(user.passwordHash)) {
                user.passwordHash = hasher.hash(user.passwordHash)
                migrated++
            }
        }
        if (migrated > 0) log.infof("%d mot(s) de passe chiffré(s) avec BCrypt", migrated)

        val email = adminEmail.map { it.trim().lowercase() }.filter { it.isNotBlank() }.orElse(null)
        val demoAdmin = email?.let { userDao.findByEmail(it) }
            ?: userDao.findByEmail(DEMO_ADMIN_EMAIL)
            ?: return

        if (email != null && demoAdmin.email == DEMO_ADMIN_EMAIL) {
            demoAdmin.email = email
            log.infof("Email du compte administrateur remplacé par %s", email)
        }

        val password = adminPassword.filter { it.isNotBlank() }.orElse(null)
        if (password != null) {
            if (password.length < 10) {
                log.error("SANKOFA_ADMIN_PASSWORD doit contenir au moins 10 caractères : ignoré")
            } else if (!hasher.matches(password, demoAdmin.passwordHash)) {
                demoAdmin.passwordHash = hasher.hash(password)
                log.info("Mot de passe administrateur mis à jour depuis SANKOFA_ADMIN_PASSWORD")
            }
        } else if (LaunchMode.current() == LaunchMode.NORMAL && hasher.matches(DEMO_PASSWORD, demoAdmin.passwordHash)) {
            val random = ByteArray(24).also { SecureRandom().nextBytes(it) }
            demoAdmin.passwordHash = hasher.hash(Base64.getEncoder().encodeToString(random))
            log.error("Le compte admin utilisait le mot de passe de démo : il est verrouillé. Définis SANKOFA_ADMIN_PASSWORD puis redémarre.")
        }
    }

    companion object {
        const val DEMO_ADMIN_EMAIL = "admin@sankofa.local"
        const val DEMO_PASSWORD = "admin123"
    }
}
