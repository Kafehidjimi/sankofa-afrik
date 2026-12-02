package com.sankofa.application.controller

import com.sankofa.application.security.CurrentUser

import jakarta.annotation.security.RolesAllowed
import com.sankofa.application.security.Roles
import io.quarkus.security.Authenticated

import com.sankofa.application.dto.request.PaymentConfirmRequest
import com.sankofa.application.dto.request.PaymentCreateRequest
import com.sankofa.application.service.PaymentService
import jakarta.ws.rs.*
import jakarta.ws.rs.core.MediaType

@Authenticated
@Path("/api/payments")
@Produces(MediaType.APPLICATION_JSON)
@Consumes(MediaType.APPLICATION_JSON)
class PaymentController(private val paymentService: PaymentService, private val currentUser: CurrentUser) {
    @POST
    fun create(request: PaymentCreateRequest) = paymentService.create(request.copy(userEmail = currentUser.ownEmail(request.userEmail)))

    @RolesAllowed(Roles.SUPER_ADMIN, Roles.ADMIN)
    @POST
    @Path("/confirm")
    fun confirm(request: PaymentConfirmRequest) = paymentService.confirm(request)

    @GET
    fun mine(@QueryParam("email") email: String?) = paymentService.mine(currentUser.ownEmail(email))

    @RolesAllowed(Roles.SUPER_ADMIN, Roles.ADMIN)
    @GET
    @Path("/admin")
    fun adminList() = paymentService.adminList()
}
