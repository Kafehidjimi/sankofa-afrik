package com.sankofa.application.controller

import com.sankofa.application.dto.request.PropertyCollectivePaymentValidateRequest
import com.sankofa.application.dto.request.PropertyCollectiveSubscriptionRequest
import com.sankofa.application.service.PropertyCollectiveSubscriptionService
import jakarta.ws.rs.*
import jakarta.ws.rs.core.MediaType

@Path("/api/property-collective-subscriptions")
@Produces(MediaType.APPLICATION_JSON)
@Consumes(MediaType.APPLICATION_JSON)
class PropertyCollectiveSubscriptionController(private val service: PropertyCollectiveSubscriptionService) {
    @GET fun list(@QueryParam("email") email: String?) = service.list(email)
    @POST fun subscribe(request: PropertyCollectiveSubscriptionRequest) = service.subscribe(request)
    @POST @Path("/validate") fun validate(request: PropertyCollectivePaymentValidateRequest) = service.validate(request)
}
