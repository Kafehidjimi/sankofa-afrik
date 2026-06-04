package com.sankofa.application.controller

import com.sankofa.application.dto.request.GenerateContractRequest
import com.sankofa.application.dto.request.SignDocumentRequest
import com.sankofa.application.service.AuditService
import com.sankofa.application.service.LegalDocumentService
import jakarta.ws.rs.*
import jakarta.ws.rs.core.MediaType
import jakarta.ws.rs.core.Response
import java.util.UUID

@Path("/api/legal")
@Produces(MediaType.APPLICATION_JSON)
@Consumes(MediaType.APPLICATION_JSON)
class LegalDocumentController(
    private val legalDocumentService: LegalDocumentService,
    private val auditService: AuditService
) {
    @GET
    @Path("/documents/purchase/{purchaseId}")
    fun documentsByPurchase(@PathParam("purchaseId") purchaseId: UUID) = legalDocumentService.documentsByPurchase(purchaseId)

    @GET
    @Path("/documents/{id}")
    fun getDocument(@PathParam("id") id: UUID) = legalDocumentService.getDocument(id)

    @GET
    @Path("/contracts")
    fun contracts() = legalDocumentService.contracts()

    @POST
    @Path("/contracts/generate")
    fun generateContract(request: GenerateContractRequest) =
        legalDocumentService.generateContract(request.assignmentId, request.observations)

    @POST
    @Path("/documents/{id}/sign")
    fun signDocument(@PathParam("id") id: UUID, request: SignDocumentRequest) =
        legalDocumentService.signDocument(id, request)

    @POST
    @Path("/contracts/{id}/sign-sankofa")
    fun signForSankofa(@PathParam("id") id: UUID, request: SignDocumentRequest) =
        legalDocumentService.signForSankofa(id, request)

    @GET
    @Path("/documents/{id}/pdf")
    @Produces("application/pdf")
    fun documentPdf(@PathParam("id") id: UUID): Response =
        Response.ok(legalDocumentService.contractPdf(id))
            .header("Content-Disposition", "inline; filename=contrat-sankofa-$id.pdf")
            .build()

    @GET
    @Path("/documents/by-reference/{reference}/pdf")
    @Produces("application/pdf")
    fun documentPdfByReference(@PathParam("reference") reference: String): Response =
        Response.ok(legalDocumentService.contractPdfByReference(reference))
            .header("Content-Disposition", "inline; filename=$reference.pdf")
            .build()

    @GET
    @Path("/audit")
    fun latestAudit() = auditService.latest()

    @GET
    @Path("/audit/{entityType}/{entityId}")
    fun auditByEntity(@PathParam("entityType") entityType: String, @PathParam("entityId") entityId: UUID) =
        auditService.byEntity(entityType, entityId)
}
