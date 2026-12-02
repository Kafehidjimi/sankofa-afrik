package com.sankofa.application.controller

import com.sankofa.application.security.CurrentUser
import com.sankofa.application.security.Roles
import com.sankofa.application.service.AdminDocumentService
import com.sankofa.application.service.AdminSettingsService
import com.sankofa.application.service.SupportResponseRequest
import com.sankofa.application.service.SupportService
import com.sankofa.application.service.SupportTicketRequest
import io.quarkus.security.Authenticated
import jakarta.annotation.security.RolesAllowed
import jakarta.ws.rs.*
import jakarta.ws.rs.core.MediaType
import java.util.UUID

@RolesAllowed(Roles.SUPER_ADMIN, Roles.ADMIN)
@Path("/api/support/tickets")
@Produces(MediaType.APPLICATION_JSON)
@Consumes(MediaType.APPLICATION_JSON)
class SupportController(private val service: SupportService, private val currentUser: CurrentUser) {
    @GET fun all() = service.all()
    @Authenticated @GET @Path("/mine") fun mine() = service.mine(currentUser.email)
    @Authenticated @POST fun create(req: SupportTicketRequest) = service.create(currentUser.email, req)
    @POST @Path("/{id}/respond") fun respond(@PathParam("id") id: UUID, req: SupportResponseRequest) = service.respond(id, currentUser.email, req)
    @PATCH @Path("/{id}/close") fun close(@PathParam("id") id: UUID) = service.close(id)
}

@RolesAllowed(Roles.SUPER_ADMIN, Roles.ADMIN)
@Path("/api/admin/settings")
@Produces(MediaType.APPLICATION_JSON)
@Consumes(MediaType.APPLICATION_JSON)
class AdminSettingsController(private val service: AdminSettingsService, private val currentUser: CurrentUser) {
    @GET fun get() = service.get()
    @PUT fun save(settings: Map<String, Any?>) = service.save(settings, currentUser.email)
}

@RolesAllowed(Roles.SUPER_ADMIN, Roles.ADMIN)
@Path("/api/documents")
@Produces(MediaType.APPLICATION_JSON)
@Consumes(MediaType.APPLICATION_JSON)
class AdminDocumentController(private val service: AdminDocumentService, private val currentUser: CurrentUser) {
    @GET fun all() = service.all()
    @PATCH @Path("/{id}/validate") fun validate(@PathParam("id") id: String) = service.review(id, true, currentUser.email)
    @PATCH @Path("/{id}/reject") fun reject(@PathParam("id") id: String) = service.review(id, false, currentUser.email)
}
