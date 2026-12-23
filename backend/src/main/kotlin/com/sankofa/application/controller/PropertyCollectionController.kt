package com.sankofa.application.controller

import com.sankofa.application.security.CurrentUser

import io.quarkus.security.Authenticated

import com.sankofa.application.dto.request.PropertyCollectionSubscriptionRequest
import com.sankofa.application.service.PropertyCollectionService
import jakarta.ws.rs.*
import jakarta.ws.rs.core.MediaType

@Authenticated
@Path("/api/property-collections")
@Produces(MediaType.APPLICATION_JSON)
@Consumes(MediaType.APPLICATION_JSON)
class PropertyCollectionController(private val service: PropertyCollectionService, private val currentUser: CurrentUser) {
    @GET
    @Path("/subscriptions")
    fun subscriptions(@QueryParam("email") email: String?) = service.subscriptions(currentUser.scopedEmail(email))

    @POST
    @Path("/subscriptions")
    fun subscribe(request: PropertyCollectionSubscriptionRequest) = service.subscribe(request.copy(userEmail = currentUser.ownEmail(request.userEmail)))
}
