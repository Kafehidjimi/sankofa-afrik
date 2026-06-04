package com.sankofa.application.controller

import com.sankofa.application.dto.request.KycDocumentRequest
import com.sankofa.application.dto.request.KycReviewRequest
import com.sankofa.application.service.KycService
import jakarta.ws.rs.*
import jakarta.ws.rs.core.MediaType
import java.util.UUID

@Path("/api/kyc")
@Produces(MediaType.APPLICATION_JSON)
@Consumes(MediaType.APPLICATION_JSON)
class KycController(
    private val kycService: KycService
) {

    @POST
    @Path("/upload")
    fun upload(request: KycDocumentRequest) =
        kycService.upload(request)

    @GET
    @Path("/my-documents")
    fun myDocuments(@QueryParam("email") email: String) =
        kycService.myDocuments(email)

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
    ) = kycService.validate(id, request)

    @POST
    @Path("/admin/{id}/reject")
    fun reject(
        @PathParam("id") id: UUID,
        request: KycReviewRequest
    ) = kycService.reject(id, request)

    @POST
    @Path("/admin/{id}/request-complement")
    fun requestComplement(
        @PathParam("id") id: UUID,
        request: KycReviewRequest
    ) = kycService.requestComplement(id, request)
}
