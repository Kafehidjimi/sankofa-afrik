package com.sankofa.application.dto.response

import java.util.UUID

data class UserResponse(
    val id: UUID,
    val firstName: String,
    val lastName: String,
    val email: String,
    val phone: String,
    val roles: List<String>,
    val status: String,
    val kycStatus: String,
    val trustScore: Int
)

data class AuthResponse(
    val token: String,
    val user: UserResponse
)

data class KycDocumentResponse(
    val id: UUID?,
    val userEmail: String,
    val userName: String,
    val documentType: String,
    val fileName: String,
    val fileUrl: String,
    val mimeType: String?,
    val fileSize: Long?,
    val status: String,
    val rejectionReason: String?,
    val reviewedBy: String?,
    val reviewedAt: java.time.LocalDateTime?,
    val createdAt: java.time.LocalDateTime?
)

data class KycStatusResponse(
    val user: UserResponse,
    val documents: List<KycDocumentResponse>
)
