package com.sankofa.application.controller

import com.sankofa.application.dto.request.EscrowPaymentRequest
import com.sankofa.application.dto.request.PurchaseCreateRequest
import com.sankofa.application.dto.request.ReservationCreateRequest
import com.sankofa.application.service.AcquisitionService
import jakarta.ws.rs.*
import jakarta.ws.rs.core.MediaType

@Path("/api/acquisitions")
@Produces(MediaType.APPLICATION_JSON)
@Consumes(MediaType.APPLICATION_JSON)
class AcquisitionController(private val acquisitionService: AcquisitionService) {
    @POST
    @Path("/reservations")
    fun reserve(request: ReservationCreateRequest) = acquisitionService.reserve(request)

    @GET
    @Path("/reservations")
    fun myReservations(@QueryParam("email") email: String) = acquisitionService.myReservations(email)

    @POST
    @Path("/purchases")
    fun purchase(request: PurchaseCreateRequest) = acquisitionService.createPurchase(request)

    @GET
    @Path("/purchases")
    fun myPurchases(@QueryParam("email") email: String) = acquisitionService.myPurchases(email)

    @POST
    @Path("/escrow-payments")
    fun escrowPayment(request: EscrowPaymentRequest) = acquisitionService.createEscrowPayment(request)

    @GET
    @Path("/escrow-accounts")
    fun myEscrowAccounts(@QueryParam("email") email: String) = acquisitionService.myEscrowAccounts(email)
}
