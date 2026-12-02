package com.sankofa.application.controller

import com.sankofa.application.dto.request.PaymentConfirmRequest
import com.sankofa.application.dto.request.PaymentCreateRequest
import com.sankofa.application.service.PaymentService
import jakarta.ws.rs.*
import jakarta.ws.rs.core.MediaType

@Path("/api/payments")
@Produces(MediaType.APPLICATION_JSON)
@Consumes(MediaType.APPLICATION_JSON)
class PaymentController(private val paymentService: PaymentService) {
    @POST
    fun create(request: PaymentCreateRequest) = paymentService.create(request)

    @POST
    @Path("/confirm")
    fun confirm(request: PaymentConfirmRequest) = paymentService.confirm(request)

    @GET
    fun mine(@QueryParam("email") email: String) = paymentService.mine(email)

    @GET
    @Path("/admin")
    fun adminList() = paymentService.adminList()
}
