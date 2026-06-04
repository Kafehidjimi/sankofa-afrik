package com.sankofa.application.dto.request

import com.sankofa.domain.entity.SignatureParty
import java.util.UUID

data class GenerateContractRequest(
    val assignmentId: UUID,
    val observations: String? = null
)

data class SignDocumentRequest(
    val party: SignatureParty,
    val userId: UUID? = null,
    val signatureDataUrl: String,
    val ipAddress: String? = null,
    val userAgent: String? = null
)
