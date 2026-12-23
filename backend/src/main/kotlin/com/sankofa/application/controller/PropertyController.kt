package com.sankofa.application.controller

import jakarta.annotation.security.RolesAllowed
import com.sankofa.application.security.Roles
import jakarta.annotation.security.PermitAll

import com.sankofa.application.dto.request.PropertyCreateRequest
import com.sankofa.application.dto.request.PropertyUpdateRequest
import com.sankofa.application.service.PropertyService
import com.sankofa.domain.enums.OperationType
import jakarta.ws.rs.*
import jakarta.ws.rs.core.MediaType
import java.math.BigDecimal
import java.util.UUID

@RolesAllowed(Roles.SUPER_ADMIN, Roles.ADMIN)
@Path("/api/properties")
@Produces(MediaType.APPLICATION_JSON)
@Consumes(MediaType.APPLICATION_JSON)
class PropertyController(private val propertyService: PropertyService) {
    @GET
    fun list() = propertyService.list()

    @PermitAll
    @GET
    @Path("/marketplace")
    fun marketplace(
        @QueryParam("q") q: String?,
        @QueryParam("operationType") operationType: OperationType?,
        @QueryParam("city") city: String?,
        @QueryParam("minPrice") minPrice: BigDecimal?,
        @QueryParam("maxPrice") maxPrice: BigDecimal?
    ) = propertyService.marketplace(q, operationType, city, minPrice, maxPrice)

    @PermitAll
    @GET
    @Path("/featured")
    fun featured() = propertyService.featured()

    @PermitAll
    @GET
    @Path("/stats")
    fun stats() = propertyService.stats()

    @PermitAll
    @GET
    @Path("/{id}")
    fun get(@PathParam("id") id: UUID) = propertyService.get(id)

    @POST
    fun create(request: PropertyCreateRequest) = propertyService.create(request)

    @PUT
    @Path("/{id}")
    fun update(@PathParam("id") id: UUID, request: PropertyUpdateRequest) = propertyService.update(id, request)

    @DELETE
    @Path("/{id}")
    fun delete(@PathParam("id") id: UUID) = propertyService.delete(id)
}
