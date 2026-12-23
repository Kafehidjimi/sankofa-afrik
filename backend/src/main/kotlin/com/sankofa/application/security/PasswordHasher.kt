package com.sankofa.application.security

import jakarta.enterprise.context.ApplicationScoped
import org.mindrot.jbcrypt.BCrypt

/**
 * Chiffre les mots de passe avec BCrypt : on ne stocke jamais le mot de passe lui-même,
 * seulement une empreinte impossible à inverser.
 */
@ApplicationScoped
class PasswordHasher {
    fun hash(raw: String): String = BCrypt.hashpw(raw, BCrypt.gensalt(12))

    fun isHashed(stored: String): Boolean = stored.startsWith("\$2a\$") || stored.startsWith("\$2b\$") || stored.startsWith("\$2y\$")

    fun matches(raw: String, stored: String): Boolean =
        if (isHashed(stored)) runCatching { BCrypt.checkpw(raw, stored) }.getOrDefault(false) else false
}
