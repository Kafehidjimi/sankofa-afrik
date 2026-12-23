package com.sankofa.application.security

import com.sankofa.domain.entity.User
import io.smallrye.jwt.build.Jwt
import jakarta.enterprise.context.ApplicationScoped
import org.eclipse.microprofile.config.inject.ConfigProperty
import java.time.Duration

/**
 * Fabrique le jeton de connexion (JWT) signé par le serveur.
 * Il contient l'email (upn) et les rôles (groups) de l'utilisateur.
 */
@ApplicationScoped
class TokenService(
    @ConfigProperty(name = "mp.jwt.verify.issuer") private val issuer: String,
    @ConfigProperty(name = "sankofa.jwt.lifespan-hours", defaultValue = "12") private val lifespanHours: Long
) {
    fun issue(user: User): String =
        Jwt.issuer(issuer)
            .upn(user.email)
            .subject(user.id.toString())
            .groups(user.roles.map { it.name }.toSet())
            .expiresIn(Duration.ofHours(lifespanHours))
            .sign()
}
