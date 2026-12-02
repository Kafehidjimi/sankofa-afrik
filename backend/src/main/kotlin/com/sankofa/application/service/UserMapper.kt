package com.sankofa.application.service

import com.sankofa.application.dto.response.KycDocumentResponse
import com.sankofa.application.dto.response.UserResponse
import com.sankofa.domain.entity.KycDocument
import com.sankofa.domain.entity.User

object UserMapper {
    fun toResponse(user: User) = UserResponse(
        id = user.id!!,
        firstName = user.firstName,
        lastName = user.lastName,
        email = user.email,
        phone = user.phone,
        roles = user.roles.map { it.name }.sorted(),
        status = user.status.name,
        kycStatus = user.kycStatus.name,
        trustScore = user.trustScore
    )

  fun toKycDocumentResponse(document: KycDocument): KycDocumentResponse =
    KycDocumentResponse(
        id = document.id,
        userEmail = document.user.email,
        userName = "${document.user.firstName} ${document.user.lastName}",
        documentType = document.documentType.name,
        fileName = document.fileName,
        fileUrl = document.fileUrl,
        mimeType = document.mimeType,
        fileSize = document.fileSize,
        status = document.status.name,
        rejectionReason = document.rejectionReason,
        reviewedBy = document.reviewedBy?.email,
        reviewedAt = document.reviewedAt,
        createdAt = document.createdAt
    )
}
