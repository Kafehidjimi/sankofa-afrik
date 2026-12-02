package com.sankofa.domain.entity

import com.sankofa.domain.enums.*
import jakarta.persistence.*
import java.math.BigDecimal
import java.time.LocalDate
import java.time.LocalDateTime

@Entity
@Table(name = "coproprietes")
class Copropriete : BaseEntity() {
    @Column(nullable = false, unique = true, length = 80)
    lateinit var reference: String

    @Column(nullable = false, length = 180)
    lateinit var name: String

    @Column(columnDefinition = "TEXT")
    var description: String? = null

    @Column(length = 255)
    var address: String? = null

    @Column(length = 100)
    var city: String? = null

    @Column(length = 100)
    var commune: String? = null

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "source_property_id")
    var sourceProperty: Property? = null

    @Column(name = "syndic_name", nullable = false, length = 180)
    var syndicName: String = "SANKOFA AFRIK"

    @Column(name = "bank_account_label", length = 180)
    var bankAccountLabel: String? = null

    @Column(name = "bank_account_number", length = 120)
    var bankAccountNumber: String? = null

    @Column(name = "management_fee", nullable = false, precision = 19, scale = 2)
    var managementFee: BigDecimal = BigDecimal.ZERO

    @Column(name = "reserve_fund_balance", nullable = false, precision = 19, scale = 2)
    var reserveFundBalance: BigDecimal = BigDecimal.ZERO

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    var status: CoproprieteStatus = CoproprieteStatus.ACTIVE
}

@Entity
@Table(name = "coproprietaires")
class Coproprietaire : BaseEntity() {
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id")
    var user: User? = null

    @Column(name = "full_name", nullable = false, length = 180)
    lateinit var fullName: String

    @Column(length = 180)
    var email: String? = null

    @Column(length = 60)
    var phone: String? = null

    @Column(length = 255)
    var address: String? = null

    @Column(name = "id_document_url", length = 255)
    var idDocumentUrl: String? = null

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    var status: CoproprietaireStatus = CoproprietaireStatus.ACTIVE
}

@Entity
@Table(name = "copropriete_lots")
class CoproprieteLot : BaseEntity() {
    @ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "copropriete_id", nullable = false)
    lateinit var copropriete: Copropriete

    @ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "owner_id")
    var owner: Coproprietaire? = null

    @ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "source_property_id")
    var sourceProperty: Property? = null

    @Column(name = "lot_reference", nullable = false, length = 80)
    lateinit var lotReference: String

    @Column(name = "lot_type", nullable = false, length = 60)
    var lotType: String = "APPARTEMENT"

    @Column(name = "floor_label", length = 60)
    var floorLabel: String? = null

    @Column(precision = 12, scale = 2)
    var surface: BigDecimal? = null

    @Column(name = "quote_part", nullable = false, precision = 8, scale = 4)
    var quotePart: BigDecimal = BigDecimal.ZERO

    @Column(name = "lot_value", nullable = false, precision = 19, scale = 2)
    var lotValue: BigDecimal = BigDecimal.ZERO

    @Column(name = "current_value", nullable = false, precision = 19, scale = 2)
    var currentValue: BigDecimal = BigDecimal.ZERO

    @Column(name = "estimated_rent", nullable = false, precision = 19, scale = 2)
    var estimatedRent: BigDecimal = BigDecimal.ZERO

    @Column(name = "monthly_charge", nullable = false, precision = 19, scale = 2)
    var monthlyCharge: BigDecimal = BigDecimal.ZERO

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    var status: CoproLotStatus = CoproLotStatus.OCCUPE
}

@Entity
@Table(name = "copropriete_charges")
class CoproprieteCharge : BaseEntity() {
    @ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "copropriete_id", nullable = false)
    lateinit var copropriete: Copropriete

    @Column(nullable = false, length = 180)
    lateinit var title: String

    @Column(columnDefinition = "TEXT")
    var description: String? = null

    @Enumerated(EnumType.STRING) @Column(name = "charge_type", nullable = false, length = 30)
    var chargeType: CoproChargeType = CoproChargeType.RECURRENT

    @Enumerated(EnumType.STRING) @Column(nullable = false, length = 30)
    var frequency: CoproChargeFrequency = CoproChargeFrequency.MONTHLY

    @Column(nullable = false, precision = 19, scale = 2)
    lateinit var amount: BigDecimal

    @Column(name = "due_day", nullable = false)
    var dueDay: Int = 5

    @Column(nullable = false)
    var active: Boolean = true
}

@Entity
@Table(name = "copropriete_fund_calls")
class CoproprieteFundCall : BaseEntity() {
    @ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "copropriete_id", nullable = false)
    lateinit var copropriete: Copropriete

    @Column(name = "period_label", nullable = false, length = 80)
    lateinit var periodLabel: String

    @Column(name = "due_date", nullable = false)
    lateinit var dueDate: LocalDate

    @Column(name = "total_amount", nullable = false, precision = 19, scale = 2)
    var totalAmount: BigDecimal = BigDecimal.ZERO

    @Enumerated(EnumType.STRING) @Column(nullable = false, length = 30)
    var status: CoproFundCallStatus = CoproFundCallStatus.DRAFT
}

@Entity
@Table(name = "copropriete_fund_call_lines")
class CoproprieteFundCallLine : BaseEntity() {
    @ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "fund_call_id", nullable = false)
    lateinit var fundCall: CoproprieteFundCall

    @ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "lot_id", nullable = false)
    lateinit var lot: CoproprieteLot

    @ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "owner_id")
    var owner: Coproprietaire? = null

    @Column(nullable = false, precision = 19, scale = 2)
    lateinit var amount: BigDecimal

    @Column(name = "paid_amount", nullable = false, precision = 19, scale = 2)
    var paidAmount: BigDecimal = BigDecimal.ZERO

    @Column(name = "remaining_amount", nullable = false, precision = 19, scale = 2)
    var remainingAmount: BigDecimal = BigDecimal.ZERO

    @Enumerated(EnumType.STRING) @Column(nullable = false, length = 30)
    var status: CoproFundCallStatus = CoproFundCallStatus.ISSUED
}

@Entity
@Table(name = "copropriete_payments")
class CoproprietePayment : BaseEntity() {
    @ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "fund_call_line_id")
    var fundCallLine: CoproprieteFundCallLine? = null

    @ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "copropriete_id", nullable = false)
    lateinit var copropriete: Copropriete

    @ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "lot_id")
    var lot: CoproprieteLot? = null

    @ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "owner_id")
    var owner: Coproprietaire? = null

    @Column(nullable = false, unique = true, length = 80)
    lateinit var reference: String

    @Column(nullable = false, precision = 19, scale = 2)
    lateinit var amount: BigDecimal

    @Enumerated(EnumType.STRING) @Column(name = "payment_method", nullable = false, length = 40)
    lateinit var paymentMethod: PaymentMethod

    @Column(name = "proof_url", length = 255)
    var proofUrl: String? = null

    @Enumerated(EnumType.STRING) @Column(nullable = false, length = 30)
    var status: CoproPaymentStatus = CoproPaymentStatus.PENDING

    @Column(name = "validated_at")
    var validatedAt: LocalDateTime? = null

    @Column(name = "validated_by", length = 180)
    var validatedBy: String? = null
}

@Entity
@Table(name = "copropriete_documents")
class CoproprieteDocument : BaseEntity() {
    @ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "copropriete_id", nullable = false)
    lateinit var copropriete: Copropriete

    @ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "lot_id")
    var lot: CoproprieteLot? = null

    @Column(nullable = false, length = 180)
    lateinit var title: String

    @Column(name = "document_type", nullable = false, length = 60)
    lateinit var documentType: String

    @Column(name = "file_url", nullable = false, length = 255)
    lateinit var fileUrl: String

    @Enumerated(EnumType.STRING) @Column(nullable = false, length = 30)
    var status: CoproDocumentStatus = CoproDocumentStatus.ACTIVE
}
