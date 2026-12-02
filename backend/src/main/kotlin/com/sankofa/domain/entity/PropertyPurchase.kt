package com.sankofa.domain.entity

import com.sankofa.domain.enums.AcquisitionMode
import com.sankofa.domain.enums.PurchaseStatus
import jakarta.persistence.*
import java.math.BigDecimal

@Entity
@Table(name = "property_purchases")
class PropertyPurchase : BaseEntity() {

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "buyer_id", nullable = false)
    lateinit var buyer: User

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "property_id", nullable = false)
    lateinit var property: Property

    @Column(name = "total_amount", nullable = false, precision = 19, scale = 2)
    var totalAmount: BigDecimal = BigDecimal.ZERO

    @Column(name = "paid_amount", nullable = false, precision = 19, scale = 2)
    var paidAmount: BigDecimal = BigDecimal.ZERO

    @Column(name = "dossier_reference", nullable = false, length = 80, unique = true)
    lateinit var dossierReference: String

    @Column(name = "dossier_fees", nullable = false, precision = 19, scale = 2)
    var dossierFees: BigDecimal = BigDecimal.ZERO

    @Column(name = "notary_fees", nullable = false, precision = 19, scale = 2)
    var notaryFees: BigDecimal = BigDecimal.ZERO

    @Column(name = "advance_amount", nullable = false, precision = 19, scale = 2)
    var advanceAmount: BigDecimal = BigDecimal.ZERO

    @Column(name = "initial_required_amount", nullable = false, precision = 19, scale = 2)
    var initialRequiredAmount: BigDecimal = BigDecimal.ZERO

    @Column(name = "initial_paid_amount", nullable = false, precision = 19, scale = 2)
    var initialPaidAmount: BigDecimal = BigDecimal.ZERO

    @Column(name = "remaining_amount", nullable = false, precision = 19, scale = 2)
    var remainingAmount: BigDecimal = BigDecimal.ZERO

    @Enumerated(EnumType.STRING)
    @Column(name = "acquisition_mode", nullable = false, length = 40)
    var acquisitionMode: AcquisitionMode = AcquisitionMode.UNDEFINED

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 50)
    var status: PurchaseStatus = PurchaseStatus.RESERVED
}
