package com.sankofa.application.controller

import com.sankofa.application.security.CurrentUser

import jakarta.annotation.security.RolesAllowed
import com.sankofa.application.security.Roles
import jakarta.annotation.security.PermitAll
import io.quarkus.security.Authenticated

import com.sankofa.application.dto.request.*
import com.sankofa.application.service.InvestmentOpportunityService
import jakarta.ws.rs.*
import jakarta.ws.rs.core.MediaType
import java.util.UUID

@RolesAllowed(Roles.SUPER_ADMIN, Roles.ADMIN)
@Path("/api/investments")
@Produces(MediaType.APPLICATION_JSON)
@Consumes(MediaType.APPLICATION_JSON)
class InvestmentOpportunityController(private val service: InvestmentOpportunityService, private val currentUser: CurrentUser) {
    @GET @Path("/projects") fun projects() = service.listProjects()
    @PermitAll
    @GET @Path("/catalog") fun catalog() = service.listOpenProjects()
    @POST @Path("/projects") fun createProject(request: InvestmentProjectCreateRequest) = service.createProject(request)
    @PUT @Path("/projects/{id}") fun updateProject(@PathParam("id") id: UUID, request: InvestmentProjectUpdateRequest) = service.updateProject(id, request)
    @PATCH @Path("/projects/{id}/archive") fun archiveProject(@PathParam("id") id: UUID) = service.archiveProject(id)
    @PATCH @Path("/projects/{id}/publish") fun publishProject(@PathParam("id") id: UUID) = service.publishProject(id)
    @Authenticated
    @GET @Path("/subscriptions") fun subscriptions(@QueryParam("email") email: String?) = currentUser.scopedEmail(email).let { scoped -> if (scoped.isNullOrBlank()) service.adminSubscriptions() else service.mySubscriptions(scoped) }
    @Authenticated
    @POST @Path("/subscriptions") fun subscribe(request: InvestmentSubscriptionRequest) = service.subscribe(request.copy(investorEmail = currentUser.ownEmail(request.investorEmail)))
    @GET @Path("/payments") fun payments() = service.payments()
    @Authenticated
    @POST @Path("/payments") fun declarePayment(request: InvestmentPaymentRequest) = service.declarePayment(request)
    @POST @Path("/payments/validate") fun validatePayment(request: InvestmentPaymentValidateRequest) = service.validatePayment(request)
}
