package com.sankofa.application.controller

import com.sankofa.application.security.CurrentUser

import jakarta.annotation.security.RolesAllowed
import com.sankofa.application.security.Roles
import io.quarkus.security.Authenticated

import com.sankofa.application.dto.request.*
import com.sankofa.application.service.CoproprieteService
import jakarta.ws.rs.*
import jakarta.ws.rs.core.MediaType
import java.util.UUID

@RolesAllowed(Roles.SUPER_ADMIN, Roles.ADMIN)
@Path("/api/coproprietes")
@Produces(MediaType.APPLICATION_JSON)
@Consumes(MediaType.APPLICATION_JSON)
class CoproprieteController(private val service: CoproprieteService, private val currentUser: CurrentUser) {
    @GET fun list() = service.listCoproprietes()
    @POST fun create(request: CoproprieteCreateRequest) = service.createCopropriete(request)
    @PUT @Path("/{id}") fun update(@PathParam("id") id: UUID, request: CoproprieteCreateRequest) = service.updateCopropriete(id, request)
    @PATCH @Path("/{id}/archive") fun archive(@PathParam("id") id: UUID) = service.archiveCopropriete(id)

    @GET @Path("/owners") fun owners() = service.listOwners()
    @POST @Path("/owners") fun createOwner(request: CoproprietaireCreateRequest) = service.createOwner(request)

    @GET @Path("/lots") fun lots(@QueryParam("coproprieteId") coproprieteId: UUID?) = service.listLots(coproprieteId)
    @POST @Path("/lots") fun createLot(request: CoproprieteLotCreateRequest) = service.createLot(request)

    @GET @Path("/charges") fun charges(@QueryParam("coproprieteId") coproprieteId: UUID?) = service.listCharges(coproprieteId)
    @POST @Path("/charges") fun createCharge(request: CoproprieteChargeCreateRequest) = service.createCharge(request)

    @GET @Path("/fund-calls") fun fundCalls(@QueryParam("coproprieteId") coproprieteId: UUID?) = service.listFundCalls(coproprieteId)
    @POST @Path("/fund-calls/generate") fun generateFundCall(request: GenerateFundCallRequest) = service.generateFundCall(request)

    @GET @Path("/payments") fun payments() = service.listPayments()
    @Authenticated
    @POST @Path("/payments") fun declarePayment(request: CoproPaymentDeclareRequest) = service.declarePayment(request)
    @POST @Path("/payments/validate") fun validatePayment(request: CoproPaymentValidateRequest) = service.validatePayment(request)

    @Authenticated
    @GET @Path("/dashboard") fun dashboard(@QueryParam("email") email: String?) = service.ownerDashboard(currentUser.ownEmail(email))
}
