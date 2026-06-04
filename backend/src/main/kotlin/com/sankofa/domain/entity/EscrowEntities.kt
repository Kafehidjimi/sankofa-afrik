package com.sankofa.domain.entity

import com.sankofa.domain.enums.EscrowStatus
import com.sankofa.domain.enums.EscrowTransactionType
import com.sankofa.domain.enums.InstallmentStatus
import jakarta.persistence.*
import java.math.BigDecimal
import java.time.LocalDate

@Entity
@Table(name = "escrow_accounts")
class EscrowAccount : BaseEntity() {
    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "purchase_id", nullable = false, unique = true)
    lateinit var purchase: PropertyPurchase

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    lateinit var user: User

    @Column(name = "escrow_reference", nullable = false, length = 80, unique = true)
    lateinit var escrowReference: String

    @Column(name = "total_expected_amount", nullable = false, precision = 19, scale = 2)
    var totalExpectedAmount: BigDecimal = BigDecimal.ZERO

    @Column(name = "total_paid_amount", nullable = false, precision = 19, scale = 2)
    var totalPaidAmount: BigDecimal = BigDecimal.ZERO

    @Column(name = "acquisition_paid_amount", nullable = false, precision = 19, scale = 2)
    var acquisitionPaidAmount: BigDecimal = BigDecimal.ZERO

    @Column(name = "fees_paid_amount", nullable = false, precision = 19, scale = 2)
    var feesPaidAmount: BigDecimal = BigDecimal.ZERO

    @Column(name = "remaining_amount", nullable = false, precision = 19, scale = 2)
    var remainingAmount: BigDecimal = BigDecimal.ZERO

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 50)
    var status: EscrowStatus = EscrowStatus.CREE
}

@Entity
@Table(name = "escrow_transactions")
class EscrowTransaction : BaseEntity() {
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "escrow_account_id", nullable = false)
    lateinit var escrowAccount: EscrowAccount

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "payment_id")
    var payment: Payment? = null

    @Enumerated(EnumType.STRING)
    @Column(name = "transaction_type", nullable = false, length = 30)
    var transactionType: EscrowTransactionType = EscrowTransactionType.CREDIT

    @Column(nullable = false, precision = 19, scale = 2)
    var amount: BigDecimal = BigDecimal.ZERO

    @Column(nullable = false, length = 180)
    lateinit var label: String
}

@Entity
@Table(name = "payment_schedules")
class PaymentSchedule : BaseEntity() {
    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "purchase_id", nullable = false, unique = true)
    lateinit var purchase: PropertyPurchase

    @Column(name = "months_count", nullable = false)
    var monthsCount: Int = 0

    @Column(name = "monthly_amount", nullable = false, precision = 19, scale = 2)
    var monthlyAmount: BigDecimal = BigDecimal.ZERO

    @Column(name = "total_scheduled_amount", nullable = false, precision = 19, scale = 2)
    var totalScheduledAmount: BigDecimal = BigDecimal.ZERO

    @Column(nullable = false, length = 40)
    var status: String = "ACTIVE"
}

@Entity
@Table(name = "payment_installments")
class PaymentInstallment : BaseEntity() {
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "schedule_id", nullable = false)
    lateinit var schedule: PaymentSchedule

    @Column(name = "due_date", nullable = false)
    lateinit var dueDate: LocalDate

    @Column(name = "due_amount", nullable = false, precision = 19, scale = 2)
    var dueAmount: BigDecimal = BigDecimal.ZERO

    @Column(name = "paid_amount", nullable = false, precision = 19, scale = 2)
    var paidAmount: BigDecimal = BigDecimal.ZERO

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    var status: InstallmentStatus = InstallmentStatus.PENDING
}
