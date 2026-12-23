package com.sankofa.api

import jakarta.annotation.security.RolesAllowed
import com.sankofa.application.security.Roles
import jakarta.annotation.security.PermitAll

import com.sankofa.application.dto.request.PromoterRequest
import com.sankofa.application.service.PromoterService
import jakarta.ws.rs.*
import jakarta.ws.rs.core.MediaType
import java.util.UUID

@RolesAllowed(Roles.SUPER_ADMIN, Roles.ADMIN)
@Path("/api/promoters")
@Produces(MediaType.APPLICATION_JSON)
@Consumes(MediaType.APPLICATION_JSON)
class PromoterController(
    private val service: PromoterService
) {

    @PermitAll
    @GET
    fun list() = service.list()

    @PermitAll
    @GET
    @Path("/{id}")
    fun get(@PathParam("id") id: UUID) = service.get(id)

    @POST
    fun create(request: PromoterRequest) = service.create(request)

    @PUT
    @Path("/{id}")
    fun update(
        @PathParam("id") id: UUID,
        request: PromoterRequest
    ) = service.update(id, request)

    @PATCH
    @Path("/{id}/archive")
    @RolesAllowed("SUPER_ADMIN")
    fun archive(@PathParam("id") id: UUID) = service.archive(id)

    @PATCH
    @Path("/{id}/activate")
    @RolesAllowed("SUPER_ADMIN")
    fun activate(@PathParam("id") id: UUID) = service.activate(id)
}
