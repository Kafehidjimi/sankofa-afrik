package com.sankofa.domain.entity

import jakarta.persistence.*
import java.time.LocalDateTime

enum class LegalDocumentType { CONTRACT, RECEIPT, CERTIFICATE, FINAL_DEED, PAYMENT_STATEMENT, OTHER }
enum class LegalDocumentStatus { DRAFT, GENERATED, CLIENT_SIGNED, NOTARY_SIGNED, FULLY_SIGNED, SIGNED, ARCHIVED, CANCELLED }
enum class SignatureParty { CLIENT, NOTARY, SANKOFA }
enum class SignatureStatus { PENDING, SIGNED, REJECTED }

@Entity
@Table(name = "legal_documents")
class LegalDocument : BaseEntity() {
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "purchase_id", nullable = false)
    lateinit var purchase: PropertyPurchase

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "assignment_id")
    var assignment: AcquisitionNotaryAssignment? = null

    @Enumerated(EnumType.STRING)
    @Column(name = "document_type", nullable = false, length = 40)
    var documentType: LegalDocumentType = LegalDocumentType.CONTRACT

    @Column(nullable = false, length = 180)
    lateinit var title: String

    @Column(nullable = false, length = 120, unique = true)
    lateinit var reference: String

    @Column(name = "file_url", nullable = false, length = 255)
    lateinit var fileUrl: String

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 40)
    var status: LegalDocumentStatus = LegalDocumentStatus.GENERATED
}

@Entity
@Table(name = "legal_signatures")
class LegalSignature : BaseEntity() {
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "document_id", nullable = false)
    lateinit var document: LegalDocument

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id")
    var user: User? = null

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 40)
    lateinit var party: SignatureParty

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 40)
    var status: SignatureStatus = SignatureStatus.PENDING

    @Column(name = "signature_data_url", columnDefinition = "TEXT")
    var signatureDataUrl: String? = null

    @Column(name = "signed_at")
    var signedAt: LocalDateTime? = null

    @Column(name = "ip_address", length = 80)
    var ipAddress: String? = null

    @Column(name = "user_agent", length = 255)
    var userAgent: String? = null
}
