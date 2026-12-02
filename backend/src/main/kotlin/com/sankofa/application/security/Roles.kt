package com.sankofa.application.security

/**
 * Noms des rôles (table `roles`). Utilisés dans les annotations @RolesAllowed.
 */
object Roles {
    const val SUPER_ADMIN = "SUPER_ADMIN"
    const val ADMIN = "ADMIN"
    const val CLIENT = "CLIENT"
    const val NOTARY = "NOTARY"
    const val PROMOTER = "PROMOTER"
    const val PROPERTY_MANAGER = "PROPERTY_MANAGER"
    const val ACCOUNTANT = "ACCOUNTANT"

    val ADMINS = setOf(SUPER_ADMIN, ADMIN)
}
