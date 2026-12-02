package com.sankofa.application.controller

import jakarta.annotation.security.RolesAllowed
import com.sankofa.application.security.Roles
import io.quarkus.security.Authenticated

import com.sankofa.application.dto.request.KycDocumentRequest
import com.sankofa.application.dto.request.KycReviewRequest
import com.sankofa.application.service.KycService
import com.sankofa.application.security.CurrentUser
import com.sankofa.domain.dao.UserDao
import jakarta.ws.rs.*
import jakarta.ws.rs.core.MediaType
import java.util.UUID

@RolesAllowed(Roles.SUPER_ADMIN, Roles.ADMIN)
@Path("/api/kyc")
@Produces(MediaType.APPLICATION_JSON)
@Consumes(MediaType.APPLICATION_JSON)
class KycController(
    private val kycService: KycService,
    private val currentUser: CurrentUser,
    private val userDao: UserDao
) {
    private fun ownUserId(requested: String): String =
        if (currentUser.isAdmin) requested
        else userDao.findByEmail(currentUser.email)?.id?.toString() ?: throw NotAuthorizedException("Utilisateur introuvable", "Bearer")


    @Authenticated
    @POST
    @Path("/upload")
    fun upload(request: KycDocumentRequest) =
        kycService.upload(request.copy(userId = ownUserId(request.userId)))

    @Authenticated
    @GET
    @Path("/my-documents")
    fun myDocuments(@QueryParam("email") email: String?) =
        kycService.myDocuments(currentUser.ownEmail(email))

    @GET
    @Path("/admin/documents")
    fun allDocuments() =
        kycService.allDocuments()

    @GET
    @Path("/admin/pending")
    fun pendingDocuments() =
        kycService.pendingDocuments()

    @POST
    @Path("/admin/{id}/validate")
    fun validate(
        @PathParam("id") id: UUID,
        request: KycReviewRequest
    ) = kycService.validate(id, request.copy(reviewerEmail = currentUser.email))

    @POST
    @Path("/admin/{id}/reject")
    fun reject(
        @PathParam("id") id: UUID,
        request: KycReviewRequest
    ) = kycService.reject(id, request.copy(reviewerEmail = currentUser.email))

    @POST
    @Path("/admin/{id}/request-complement")
    fun requestComplement(
        @PathParam("id") id: UUID,
        request: KycReviewRequest
    ) = kycService.requestComplement(id, request.copy(reviewerEmail = currentUser.email))
}
