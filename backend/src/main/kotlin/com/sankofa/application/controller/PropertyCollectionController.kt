package com.sankofa.application.controller

import com.sankofa.application.dto.request.PropertyCollectionSubscriptionRequest
import com.sankofa.application.service.PropertyCollectionService
import jakarta.ws.rs.*
import jakarta.ws.rs.core.MediaType

@Path("/api/property-collections")
@Produces(MediaType.APPLICATION_JSON)
@Consumes(MediaType.APPLICATION_JSON)
class PropertyCollectionController(private val service: PropertyCollectionService) {
    @GET
    @Path("/subscriptions")
    fun subscriptions(@QueryParam("email") email: String?) = service.subscriptions(email)

    @POST
    @Path("/subscriptions")
    fun subscribe(request: PropertyCollectionSubscriptionRequest) = service.subscribe(request)
}
