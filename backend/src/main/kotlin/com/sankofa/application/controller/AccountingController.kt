package com.sankofa.application.controller

import jakarta.annotation.security.RolesAllowed
import com.sankofa.application.security.Roles

import com.sankofa.application.service.AccountingAccountRequest
import com.sankofa.application.service.AccountingEntryRequest
import com.sankofa.application.service.AccountingService
import com.sankofa.application.service.AccountingValidationRequest
import jakarta.ws.rs.*
import jakarta.ws.rs.core.MediaType
import java.util.UUID

@RolesAllowed(Roles.SUPER_ADMIN, Roles.ADMIN, Roles.ACCOUNTANT)
@Path("/api/accounting")
@Produces(MediaType.APPLICATION_JSON)
@Consumes(MediaType.APPLICATION_JSON)
class AccountingController(private val service: AccountingService) {
    @GET
    @Path("/dashboard")
    fun dashboard() = service.dashboard()

    @GET
    @Path("/accounts")
    fun accounts() = service.accounts()

    @POST
    @Path("/accounts")
    fun createAccount(request: AccountingAccountRequest) = service.createAccount(request)

    @PUT
    @Path("/accounts/{id}")
    fun updateAccount(@PathParam("id") id: UUID, request: AccountingAccountRequest) = service.updateAccount(id, request)

    @PATCH
    @Path("/accounts/{id}/archive")
    fun archiveAccount(@PathParam("id") id: UUID) = service.archiveAccount(id)

    @GET
    @Path("/entries")
    fun entries(@QueryParam("type") type: String?) = service.entries(type)

    @POST
    @Path("/entries")
    fun createEntry(request: AccountingEntryRequest) = service.createEntry(request)

    @PUT
    @Path("/entries/{id}")
    fun updateEntry(@PathParam("id") id: UUID, request: AccountingEntryRequest) = service.updateEntry(id, request)

    @PATCH
    @Path("/entries/{id}/archive")
    fun archiveEntry(@PathParam("id") id: UUID) = service.archiveEntry(id)

    @POST
    @Path("/entries/validate")
    fun validateEntry(request: AccountingValidationRequest) = service.validateEntry(request)

    @POST
    @Path("/entries/reject")
    fun rejectEntry(request: AccountingValidationRequest) = service.rejectEntry(request)
}
