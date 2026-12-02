package com.sankofa.application.security

import io.quarkus.security.identity.SecurityIdentity
import jakarta.enterprise.context.RequestScoped
import jakarta.ws.rs.ForbiddenException
import jakarta.ws.rs.NotAuthorizedException

/**
 * Donne l'utilisateur connecté de la requête en cours, à partir de son jeton.
 * On ne fait plus confiance à l'email envoyé par le navigateur : un client ne peut agir
 * que sur son propre compte, un admin peut agir pour n'importe qui.
 */
@RequestScoped
class CurrentUser(private val identity: SecurityIdentity) {

    val email: String
        get() {
            if (identity.isAnonymous) throw NotAuthorizedException("Connexion requise", "Bearer")
            return identity.principal.name.trim().lowercase()
        }

    val isAdmin: Boolean
        get() = !identity.isAnonymous && Roles.ADMINS.any { identity.hasRole(it) }

    fun hasRole(role: String): Boolean = !identity.isAnonymous && identity.hasRole(role)

    /** Email à utiliser : celui demandé si admin (ou vide = tous pour un admin), sinon toujours le sien. */
    fun scopedEmail(requested: String?): String? =
        if (isAdmin) requested?.takeIf { it.isNotBlank() } else email

    /** Comme [scopedEmail] mais toujours renseigné (admin sans email demandé = son propre email). */
    fun ownEmail(requested: String?): String =
        if (isAdmin && !requested.isNullOrBlank()) requested else email

    fun requireAdmin() {
        if (!isAdmin) throw ForbiddenException("Accès réservé à l'administration")
    }
}
