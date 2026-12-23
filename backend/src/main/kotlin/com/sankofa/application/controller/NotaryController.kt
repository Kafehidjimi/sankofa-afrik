package com.sankofa.application.controller

import com.sankofa.application.security.CurrentUser
import com.sankofa.application.security.Roles
import jakarta.annotation.security.PermitAll
import jakarta.annotation.security.RolesAllowed
import com.sankofa.application.dto.request.AssignNotaryRequest
import com.sankofa.application.dto.request.CreateNotaryAppointmentRequest
import com.sankofa.application.dto.request.NotaryCreateRequest
import com.sankofa.application.dto.request.NotaryUpdateRequest
import com.sankofa.application.dto.request.SignNotaryAssignmentRequest
import com.sankofa.application.dto.request.UpdateAssignmentStatusRequest
import com.sankofa.application.dto.request.UpdateNotaryAppointmentStatusRequest
import com.sankofa.application.service.NotaryService
import jakarta.ws.rs.*
import jakarta.ws.rs.core.MediaType
import jakarta.ws.rs.core.Response
import java.util.UUID

@RolesAllowed(Roles.SUPER_ADMIN, Roles.ADMIN)
@Path("/api/notaries")
@Produces(MediaType.APPLICATION_JSON)
@Consumes(MediaType.APPLICATION_JSON)
class NotaryAdminController(private val notaryService: NotaryService) {
    @GET
    fun list() = notaryService.listNotaries()

    @PermitAll
    @GET
    @Path("/active")
    fun active() = notaryService.activeNotaries()

    @POST
    fun create(request: NotaryCreateRequest) = notaryService.createNotary(request)

    @GET
    @Path("/{id}")
    fun get(@PathParam("id") id: UUID) = notaryService.getNotary(id)

    @PUT
    @Path("/{id}")
    fun update(@PathParam("id") id: UUID, request: NotaryUpdateRequest) = notaryService.updateNotary(id, request)

    @GET
    @Path("/admin/dossiers")
    fun adminDossiers() = notaryService.adminDossiers()

    @POST
    @Path("/admin/assign")
    fun assign(request: AssignNotaryRequest) = notaryService.assignNotary(request)

    @PATCH
    @Path("/admin/assignments/{id}/status")
    fun updateAssignmentStatus(
        @PathParam("id") id: UUID,
        request: UpdateAssignmentStatusRequest
    ) = notaryService.updateAssignmentStatus(id, request)
}

@RolesAllowed(Roles.SUPER_ADMIN, Roles.ADMIN, Roles.NOTARY)
@Path("/api/notary")
@Produces(MediaType.APPLICATION_JSON)
@Consumes(MediaType.APPLICATION_JSON)
class NotaryPortalController(private val notaryService: NotaryService, private val currentUser: CurrentUser) {
    @GET
    @Path("/dossiers")
    fun myDossiers(@QueryParam("email") email: String?) = notaryService.dossiersForNotary(currentUser.ownEmail(email))

    @POST
    @Path("/appointments")
    @Consumes(MediaType.APPLICATION_JSON)
    @Produces(MediaType.APPLICATION_JSON)
    fun createAppointment(request: CreateNotaryAppointmentRequest) = notaryService.createAppointment(request)

    @GET
    @Path("/appointments")
    fun appointments(@QueryParam("assignmentId") assignmentId: UUID) = notaryService.appointmentsByAssignment(assignmentId)

    @PATCH
    @Path("/appointments/{id}/status")
    fun updateAppointmentStatus(
        @PathParam("id") id: UUID,
        request: UpdateNotaryAppointmentStatusRequest
    ) = notaryService.updateAppointmentStatus(id, request)

    @PATCH
    @Path("/assignments/{id}/sign")
    fun signAssignment(
        @PathParam("id") id: UUID,
        request: SignNotaryAssignmentRequest
    ) = notaryService.signAssignment(id, request)

    @GET
    @Path("/contracts/{id}/pdf")
    @Produces("application/pdf")
    fun contractPdf(@PathParam("id") id: UUID): Response {
        val pdf = notaryService.contractPdf(id)
        return Response.ok(pdf)
            .header("Content-Disposition", "inline; filename=contrat-sankofa-$id.pdf")
            .build()
    }

}
