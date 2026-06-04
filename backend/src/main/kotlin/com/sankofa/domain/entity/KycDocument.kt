package com.sankofa.domain.entity

import jakarta.persistence.*
import java.time.LocalDateTime

enum class KycDocumentType {
    CNI,
    PASSPORT,
    DRIVER_LICENSE,
    PROOF_OF_INCOME,
    PROOF_OF_ADDRESS,
    PHOTO,
    RIB,
    OTHER
}

enum class KycDocumentStatus {
    PENDING,
    VALIDATED,
    REJECTED,
    COMPLEMENT_REQUESTED
}

@Entity
@Table(name = "kyc_documents")
class KycDocument : BaseEntity() {

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    lateinit var user: User

    @Enumerated(EnumType.STRING)
    @Column(name = "document_type", nullable = false, length = 50)
    lateinit var documentType: KycDocumentType

    @Column(name = "file_name", nullable = false, length = 255)
    lateinit var fileName: String

    @Column(name = "file_url", nullable = false, length = 255)
    lateinit var fileUrl: String

    @Column(name = "mime_type", length = 100)
    var mimeType: String? = null

    @Column(name = "file_size")
    var fileSize: Long? = null

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 50)
    var status: KycDocumentStatus = KycDocumentStatus.PENDING

    @Column(name = "rejection_reason", columnDefinition = "TEXT")
    var rejectionReason: String? = null

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "reviewed_by")
    var reviewedBy: User? = null

    @Column(name = "reviewed_at")
    var reviewedAt: LocalDateTime? = null
}
