package com.sankofa.api

import com.sankofa.application.dto.request.PromoterRequest
import com.sankofa.application.service.PromoterService
import jakarta.annotation.security.RolesAllowed
import jakarta.ws.rs.*
import jakarta.ws.rs.core.MediaType
import java.util.UUID

@Path("/api/promoters")
@Produces(MediaType.APPLICATION_JSON)
@Consumes(MediaType.APPLICATION_JSON)
class PromoterController(
    private val service: PromoterService
) {

    @GET
    @RolesAllowed("ADMIN", "SUPER_ADMIN")
    fun list() = service.list()

    @GET
    @Path("/{id}")
    @RolesAllowed("ADMIN", "SUPER_ADMIN")
    fun get(@PathParam("id") id: UUID) = service.get(id)

    @POST
    @RolesAllowed("ADMIN", "SUPER_ADMIN")
    fun create(request: PromoterRequest) = service.create(request)

    @PUT
    @Path("/{id}")
    @RolesAllowed("ADMIN", "SUPER_ADMIN")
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
