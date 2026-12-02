package com.sankofa.application.dto.request

import com.sankofa.domain.entity.KycDocumentType

data class RegisterRequest(
    val firstName: String,
    val lastName: String,
    val email: String,
    val phone: String,
    val password: String
)

data class LoginRequest(
    val email: String,
    val password: String
)

data class KycUploadRequest(
    val userId: String,
    val documentType: KycDocumentType,
    val fileName: String,
    val fileUrl: String
)
