package com.sankofa.application.controller

import jakarta.annotation.security.RolesAllowed
import com.sankofa.application.security.Roles
import io.quarkus.security.Authenticated

import com.sankofa.application.dto.request.*
import com.sankofa.application.service.CoproAssembleeService
import jakarta.ws.rs.*
import jakarta.ws.rs.core.MediaType
import java.util.UUID

@RolesAllowed(Roles.SUPER_ADMIN, Roles.ADMIN)
@Path("/api/coproprietes/assemblees")
@Produces(MediaType.APPLICATION_JSON)
@Consumes(MediaType.APPLICATION_JSON)
class CoproAssembleeController(private val service: CoproAssembleeService) {
    @Authenticated
    @GET fun list() = service.listAssemblies()
    @POST fun create(request: CoproAssemblyCreateRequest) = service.createAssembly(request)
    @Authenticated
    @GET @Path("/{id}/resolutions") fun resolutions(@PathParam("id") id: UUID) = service.listResolutions(id)
    @GET @Path("/{id}/attendance") fun attendance(@PathParam("id") id: UUID) = service.listAttendance(id)
    @POST @Path("/resolutions") fun createResolution(request: CoproResolutionCreateRequest) = service.createResolution(request)
    @POST @Path("/attendance") fun attendance(request: CoproAttendanceRequest) = service.markAttendance(request)
    @Authenticated
    @POST @Path("/votes") fun vote(request: CoproVoteRequest) = service.vote(request)
    @POST @Path("/{id}/close") fun close(@PathParam("id") id: UUID) = service.closeAssembly(id)
}
