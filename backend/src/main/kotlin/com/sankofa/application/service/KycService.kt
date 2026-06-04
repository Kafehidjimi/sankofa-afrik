package com.sankofa.application.service

import com.sankofa.application.dto.request.KycReviewRequest
import com.sankofa.application.dto.request.KycDocumentRequest
import com.sankofa.application.dto.response.KycDocumentResponse
import com.sankofa.application.dto.response.KycStatusResponse
import com.sankofa.domain.dao.KycDocumentDao
import com.sankofa.domain.dao.UserDao
import com.sankofa.domain.entity.KycDocument
import com.sankofa.domain.entity.KycDocumentStatus
import com.sankofa.domain.entity.KycStatus
import jakarta.enterprise.context.ApplicationScoped
import jakarta.transaction.Transactional
import jakarta.ws.rs.NotFoundException
import java.time.LocalDateTime
import java.util.UUID

@ApplicationScoped
class KycService(
    private val userDao: UserDao,
    private val kycDocumentDao: KycDocumentDao
) {
    fun status(userId: UUID): KycStatusResponse {
        val user = userDao.findById(userId)
            ?: throw NotFoundException("Utilisateur introuvable")

        val docs = kycDocumentDao.findByUserId(userId)
            .map(UserMapper::toKycDocumentResponse)

        return KycStatusResponse(UserMapper.toResponse(user), docs)
    }

    @Transactional
    fun upload(request: KycDocumentRequest): KycStatusResponse {
        val userId = UUID.fromString(request.userId)

        val user = userDao.findById(userId)
            ?: throw NotFoundException("Utilisateur introuvable")

        val document = KycDocument().apply {
            this.user = user
            this.documentType = request.documentType
            this.fileName = request.fileName
            this.fileUrl = request.fileUrl
            this.mimeType = request.mimeType
            this.fileSize = request.fileSize
            this.status = KycDocumentStatus.PENDING
        }

        user.kycStatus = KycStatus.PENDING
        kycDocumentDao.persist(document)

        return status(userId)
    }

    fun myDocuments(email: String): List<KycDocumentResponse> {
        val user = userDao.findByEmail(email)
            ?: throw NotFoundException("Utilisateur introuvable")

        return kycDocumentDao.findByUserId(user.id!!)
            .map(UserMapper::toKycDocumentResponse)
    }

    fun allDocuments(): List<KycDocumentResponse> =
        kycDocumentDao.listAll().map(UserMapper::toKycDocumentResponse)

    fun pendingDocuments(): List<KycDocumentResponse> =
        kycDocumentDao.findPending().map(UserMapper::toKycDocumentResponse)

    @Transactional
    fun validate(id: UUID, request: KycReviewRequest): KycDocumentResponse {
        val reviewer = userDao.findByEmail(request.reviewerEmail)
            ?: throw NotFoundException("Validateur introuvable")

        val document = kycDocumentDao.findById(id)
            ?: throw NotFoundException("Document introuvable")

        document.status = KycDocumentStatus.VALIDATED
        document.reviewedBy = reviewer
        document.reviewedAt = LocalDateTime.now()
        document.rejectionReason = null
        document.user.kycStatus = computeGlobalKycStatus(document.user.id!!)

        return UserMapper.toKycDocumentResponse(document)
    }

    @Transactional
    fun reject(id: UUID, request: KycReviewRequest): KycDocumentResponse {
        val reviewer = userDao.findByEmail(request.reviewerEmail)
            ?: throw NotFoundException("Validateur introuvable")

        val document = kycDocumentDao.findById(id)
            ?: throw NotFoundException("Document introuvable")

        document.status = KycDocumentStatus.REJECTED
        document.reviewedBy = reviewer
        document.reviewedAt = LocalDateTime.now()
        document.rejectionReason = request.reason ?: "Document rejeté"
        document.user.kycStatus = KycStatus.REJECTED

        return UserMapper.toKycDocumentResponse(document)
    }

    @Transactional
    fun requestComplement(id: UUID, request: KycReviewRequest): KycDocumentResponse {
        val reviewer = userDao.findByEmail(request.reviewerEmail)
            ?: throw NotFoundException("Validateur introuvable")

        val document = kycDocumentDao.findById(id)
            ?: throw NotFoundException("Document introuvable")

        document.status = KycDocumentStatus.COMPLEMENT_REQUESTED
        document.reviewedBy = reviewer
        document.reviewedAt = LocalDateTime.now()
        document.rejectionReason = request.reason ?: "Complément demandé"
        document.user.kycStatus = KycStatus.PENDING

        return UserMapper.toKycDocumentResponse(document)
    }
    private fun computeGlobalKycStatus(userId: UUID): KycStatus {
    val documents = kycDocumentDao.findByUserId(userId)

    val validatedTypes = documents
        .filter { it.status == KycDocumentStatus.VALIDATED }
        .map { it.documentType.name }
        .toSet()

    val hasIdentity = validatedTypes.any {
        it == "CNI" || it == "PASSPORT" || it == "DRIVER_LICENSE"
    }

    val hasIncome = validatedTypes.contains("PROOF_OF_INCOME")
    val hasAddress = validatedTypes.contains("PROOF_OF_ADDRESS")
    val hasPhoto = validatedTypes.contains("PHOTO")
    val hasRib = validatedTypes.contains("RIB")

    return if (hasIdentity && hasIncome && hasAddress && hasPhoto && hasRib) {
        KycStatus.APPROVED
    } else {
        KycStatus.PENDING
    }
}
}



