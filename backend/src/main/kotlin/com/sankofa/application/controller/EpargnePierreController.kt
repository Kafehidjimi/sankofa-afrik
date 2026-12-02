package com.sankofa.application.controller

import com.sankofa.application.security.CurrentUser
import com.sankofa.application.security.Roles
import com.sankofa.application.service.EpargneGroupRequest
import com.sankofa.application.service.EpargneMemberRequest
import com.sankofa.application.service.EpargnePaymentRequest
import com.sankofa.application.service.EpargnePierreService
import io.quarkus.security.Authenticated
import jakarta.annotation.security.RolesAllowed
import jakarta.ws.rs.*
import jakarta.ws.rs.core.MediaType
import java.util.UUID

@RolesAllowed(Roles.SUPER_ADMIN, Roles.ADMIN)
@Path("/api/epargne-pierre")
@Produces(MediaType.APPLICATION_JSON)
@Consumes(MediaType.APPLICATION_JSON)
class EpargnePierreController(private val service: EpargnePierreService, private val currentUser: CurrentUser) {

    // ----- Administration -----
    @GET @Path("/groups") fun groups() = service.groups()
    @POST @Path("/groups") fun createGroup(req: EpargneGroupRequest) = service.createGroup(req)
    @PUT @Path("/groups/{id}") fun updateGroup(@PathParam("id") id: UUID, req: EpargneGroupRequest) = service.updateGroup(id, req)
    @GET @Path("/groups/{id}/members") fun members(@PathParam("id") id: UUID) = service.members(id)
    @POST @Path("/groups/{id}/members") fun addMember(@PathParam("id") id: UUID, req: EpargneMemberRequest) = service.addMember(id, req.email, req.name)
    @GET @Path("/payments/all") fun allPayments() = service.allPayments()
    @PATCH @Path("/payments/{id}/validate") fun validate(@PathParam("id") id: UUID) = service.review(id, "VALIDATED", currentUser.email)
    @PATCH @Path("/payments/{id}/reject") fun reject(@PathParam("id") id: UUID) = service.review(id, "REJECTED", currentUser.email)

    // ----- Espace client -----
    @Authenticated @GET @Path("/groups/open") fun openGroups() = service.openGroups()
    @Authenticated @POST @Path("/groups/{id}/join") fun join(@PathParam("id") id: UUID) = service.addMember(id, currentUser.email, null)
    @Authenticated @GET @Path("/plans") fun plans(@QueryParam("email") email: String?) = service.myPlans(currentUser.ownEmail(email))
    @Authenticated @GET @Path("/payments") fun payments(@QueryParam("email") email: String?) = service.myPayments(currentUser.ownEmail(email))
    @Authenticated @POST @Path("/payments") fun declare(req: EpargnePaymentRequest) = service.declarePayment(currentUser.email, req)
}
