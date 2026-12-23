package com.sankofa.infrastructure.exception

import jakarta.ws.rs.WebApplicationException
import jakarta.ws.rs.core.MediaType
import jakarta.ws.rs.core.Response
import org.jboss.resteasy.reactive.server.ServerExceptionMapper

/**
 * Renvoie les erreurs prévues (400, 401, 403, 404…) au format JSON { "message": "..." }
 * pour que le site puisse afficher le message en français à l'utilisateur.
 */
class ApiExceptionMapper {
    @ServerExceptionMapper
    fun map(e: WebApplicationException): Response {
        val status = e.response?.status ?: 500
        val message = e.message?.takeIf { it.isNotBlank() && !it.startsWith("HTTP ") } ?: when (status) {
            401 -> "Connexion requise"
            403 -> "Accès refusé"
            404 -> "Élément introuvable"
            else -> "Requête invalide"
        }
        val builder = Response.status(status).type(MediaType.APPLICATION_JSON).entity(mapOf("message" to message))
        e.response?.getHeaderString("WWW-Authenticate")?.let { builder.header("WWW-Authenticate", it) }
        return builder.build()
    }
}
