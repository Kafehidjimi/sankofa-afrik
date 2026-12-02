package com.sankofa.application.controller

import com.sankofa.application.security.CurrentUser

import io.quarkus.security.Authenticated

import com.sankofa.application.dto.request.EscrowPaymentRequest
import com.sankofa.application.dto.request.PurchaseCreateRequest
import com.sankofa.application.dto.request.ReservationCreateRequest
import com.sankofa.application.service.AcquisitionService
import jakarta.ws.rs.*
import jakarta.ws.rs.core.MediaType

@Authenticated
@Path("/api/acquisitions")
@Produces(MediaType.APPLICATION_JSON)
@Consumes(MediaType.APPLICATION_JSON)
class AcquisitionController(private val acquisitionService: AcquisitionService, private val currentUser: CurrentUser) {
    @POST
    @Path("/reservations")
    fun reserve(request: ReservationCreateRequest) = acquisitionService.reserve(request.copy(userEmail = currentUser.ownEmail(request.userEmail)))

    @GET
    @Path("/reservations")
    fun myReservations(@QueryParam("email") email: String?) = acquisitionService.myReservations(currentUser.ownEmail(email))

    @POST
    @Path("/purchases")
    fun purchase(request: PurchaseCreateRequest) = acquisitionService.createPurchase(request.copy(userEmail = currentUser.ownEmail(request.userEmail)))

    @GET
    @Path("/purchases")
    fun myPurchases(@QueryParam("email") email: String?) = acquisitionService.myPurchases(currentUser.ownEmail(email))

    @POST
    @Path("/escrow-payments")
    fun escrowPayment(request: EscrowPaymentRequest) = acquisitionService.createEscrowPayment(request.copy(userEmail = currentUser.ownEmail(request.userEmail)))

    @GET
    @Path("/escrow-accounts")
    fun myEscrowAccounts(@QueryParam("email") email: String?) = acquisitionService.myEscrowAccounts(currentUser.ownEmail(email))
}
