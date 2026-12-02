package com.sankofa.application.dto.request

import com.sankofa.domain.entity.KycDocumentType

data class KycDocumentRequest(
    val userId: String,
    val documentType: KycDocumentType,
    val fileName: String,
    val fileUrl: String,
    val mimeType: String? = null,
    val fileSize: Long? = null
)
