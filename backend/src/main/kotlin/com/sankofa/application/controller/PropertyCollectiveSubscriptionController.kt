package com.sankofa.application.controller

import com.sankofa.application.security.CurrentUser

import jakarta.annotation.security.RolesAllowed
import com.sankofa.application.security.Roles
import io.quarkus.security.Authenticated

import com.sankofa.application.dto.request.PropertyCollectivePaymentValidateRequest
import com.sankofa.application.dto.request.PropertyCollectiveSubscriptionRequest
import com.sankofa.application.service.PropertyCollectiveSubscriptionService
import jakarta.ws.rs.*
import jakarta.ws.rs.core.MediaType

@Authenticated
@Path("/api/property-collective-subscriptions")
@Produces(MediaType.APPLICATION_JSON)
@Consumes(MediaType.APPLICATION_JSON)
class PropertyCollectiveSubscriptionController(private val service: PropertyCollectiveSubscriptionService, private val currentUser: CurrentUser) {
    @GET fun list(@QueryParam("email") email: String?) = service.list(currentUser.scopedEmail(email))
    @POST fun subscribe(request: PropertyCollectiveSubscriptionRequest) = service.subscribe(request.copy(subscriberEmail = currentUser.ownEmail(request.subscriberEmail)))
    @RolesAllowed(Roles.SUPER_ADMIN, Roles.ADMIN)
    @POST @Path("/validate") fun validate(request: PropertyCollectivePaymentValidateRequest) = service.validate(request)
}
