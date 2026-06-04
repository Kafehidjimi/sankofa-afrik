package com.sankofa.domain.entity

import com.sankofa.domain.enums.*
import jakarta.persistence.*
import java.math.BigDecimal
import java.time.LocalDate

@Entity
@Table(name = "property_reservations")
class PropertyReservation : BaseEntity() {
    @ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "property_id", nullable = false)
    lateinit var property: Property
    @ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "user_id", nullable = false)
    lateinit var user: User
    @Column(name = "reservation_amount", nullable = false, precision = 19, scale = 2)
    lateinit var reservationAmount: BigDecimal
    @Enumerated(EnumType.STRING) @Column(nullable = false, length = 30)
    var status: ReservationStatus = ReservationStatus.PENDING
}

@Entity
@Table(name = "investment_projects")
class InvestmentProject : BaseEntity() {
    @ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "property_id")
    var property: Property? = null
    @Column(nullable = false, length = 180)
    lateinit var title: String
    @Column(name = "target_amount", nullable = false, precision = 19, scale = 2)
    lateinit var targetAmount: BigDecimal
    @Column(name = "collected_amount", nullable = false, precision = 19, scale = 2)
    var collectedAmount: BigDecimal = BigDecimal.ZERO
    @Column(name = "minimum_ticket", nullable = false, precision = 19, scale = 2)
    lateinit var minimumTicket: BigDecimal
    @Column(name = "expected_roi", precision = 5, scale = 2)
    var expectedRoi: BigDecimal? = null
    @Column(name = "exit_distribution_enabled", nullable = false)
    var exitDistributionEnabled: Boolean = true
    @Enumerated(EnumType.STRING) @Column(nullable = false, length = 30)
    var status: InvestmentStatus = InvestmentStatus.DRAFT
}

@Entity
@Table(name = "coownerships")
class CoOwnership : BaseEntity() {
    @OneToOne(fetch = FetchType.LAZY) @JoinColumn(name = "property_id", nullable = false)
    lateinit var property: Property
    @Column(name = "total_shares", nullable = false)
    var totalShares: Int = 0
    @Column(name = "available_shares", nullable = false)
    var availableShares: Int = 0
    @Column(name = "share_price", nullable = false, precision = 19, scale = 2)
    lateinit var sharePrice: BigDecimal
    @Column(name = "expected_roi", precision = 5, scale = 2)
    var expectedRoi: BigDecimal? = null
    @Enumerated(EnumType.STRING) @Column(nullable = false, length = 30)
    var status: CoOwnershipStatus = CoOwnershipStatus.DRAFT
}

@Entity
@Table(name = "tontine_groups")
class TontineGroup : BaseEntity() {
    @ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "property_id", nullable = false)
    lateinit var property: Property
    @Column(nullable = false, length = 180)
    lateinit var name: String
    @Column(name = "monthly_contribution", nullable = false, precision = 19, scale = 2)
    lateinit var monthlyContribution: BigDecimal
    @Column(name = "caution_amount", nullable = false, precision = 19, scale = 2)
    lateinit var cautionAmount: BigDecimal
    @Column(name = "max_members", nullable = false)
    var maxMembers: Int = 0
    @Enumerated(EnumType.STRING) @Column(nullable = false, length = 30)
    var status: TontineStatus = TontineStatus.DRAFT
    @Column(name = "start_date")
    var startDate: LocalDate? = null
}

@Entity
@Table(name = "payments")
class Payment : BaseEntity() {
    @ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "user_id", nullable = false)
    lateinit var user: User
    @Enumerated(EnumType.STRING) @Column(name = "payment_type", nullable = false, length = 40)
    lateinit var paymentType: PaymentType
    @Enumerated(EnumType.STRING) @Column(name = "payment_method", nullable = false, length = 40)
    lateinit var paymentMethod: PaymentMethod
    @Column(nullable = false, precision = 19, scale = 2)
    lateinit var amount: BigDecimal
    @Column(nullable = false, length = 80, unique = true)
    lateinit var reference: String

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "purchase_id")
    var purchase: PropertyPurchase? = null

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "escrow_account_id")
    var escrowAccount: EscrowAccount? = null

    @Column(name = "proof_url", length = 255)
    var proofUrl: String? = null

    @Column(name = "external_transaction_id", length = 120)
    var externalTransactionId: String? = null

    @Enumerated(EnumType.STRING) @Column(nullable = false, length = 30)
    var status: PaymentStatus = PaymentStatus.PENDING
}
