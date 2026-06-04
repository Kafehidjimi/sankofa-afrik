package com.sankofa.application.dto.response

import java.time.LocalDateTime
import java.util.UUID

data class LegalDocumentResponse(
    val id: UUID,
    val purchaseId: UUID,
    val assignmentId: UUID?,
    val documentType: String,
    val title: String,
    val reference: String,
    val fileUrl: String,
    val status: String,
    val createdAt: LocalDateTime,
    val signatures: List<LegalSignatureResponse> = emptyList()
)

data class LegalSignatureResponse(
    val id: UUID,
    val party: String,
    val status: String,
    val signedAt: LocalDateTime?,
    val ipAddress: String?
)

data class AuditLogResponse(
    val id: UUID,
    val actorType: String,
    val actorId: UUID?,
    val action: String,
    val entityType: String,
    val entityId: UUID?,
    val status: String,
    val details: String?,
    val createdAt: LocalDateTime
)
