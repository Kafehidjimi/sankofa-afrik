package com.sankofa.domain.entity

import com.sankofa.domain.enums.PurchaseStatus
import jakarta.persistence.*
import java.math.BigDecimal
import java.time.LocalDateTime


enum class NotaryStatus { ACTIVE, INACTIVE, SUSPENDED }
enum class NotaryAssignmentStatus { ASSIGNED, UNDER_REVIEW, COMPLEMENT_REQUESTED, APPOINTMENT_SCHEDULED, SIGNED, COMPLETED, CANCELLED }
enum class NotaryAppointmentStatus { SCHEDULED, CONFIRMED, COMPLETED, CANCELLED }

@Entity
@Table(name = "notaries")
class Notary : BaseEntity() {
    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id")
    var user: User? = null

    @Column(name = "first_name", nullable = false, length = 100)
    lateinit var firstName: String

    @Column(name = "last_name", nullable = false, length = 100)
    lateinit var lastName: String

    @Column(nullable = false, unique = true, length = 150)
    lateinit var email: String

    @Column(nullable = false, length = 30)
    lateinit var phone: String

    @Column(name = "office_name", nullable = false, length = 180)
    lateinit var officeName: String

    @Column(name = "license_number", nullable = false, unique = true, length = 80)
    lateinit var licenseNumber: String

    @Column(length = 255)
    var address: String? = null

    @Column(length = 100)
    var city: String? = null

    @Column(name = "signature_url", length = 255)
    var signatureUrl: String? = null

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    var status: NotaryStatus = NotaryStatus.ACTIVE
}

@Entity
@Table(name = "acquisition_notary_assignments")
class AcquisitionNotaryAssignment : BaseEntity() {
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "purchase_id", nullable = false)
    lateinit var purchase: PropertyPurchase

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "notary_id", nullable = false)
    lateinit var notary: Notary

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 40)
    var status: NotaryAssignmentStatus = NotaryAssignmentStatus.ASSIGNED

    @Column(name = "assigned_at", nullable = false)
    var assignedAt: LocalDateTime = LocalDateTime.now()

    @Column(columnDefinition = "TEXT")
    var notes: String? = null

    @Column(name = "contract_reference", length = 80)
    var contractReference: String? = null

    @Column(name = "contract_url", length = 255)
    var contractUrl: String? = null

    @Column(name = "signed_at")
    var signedAt: LocalDateTime? = null

    @Column(name = "final_payment_unlocked", nullable = false)
    var finalPaymentUnlocked: Boolean = false

    @Column(name = "final_sale_amount", precision = 19, scale = 2)
    var finalSaleAmount: BigDecimal? = null

    @Column(name = "notary_fees", precision = 19, scale = 2)
    var notaryFees: BigDecimal? = null

    @Column(name = "registration_fees", precision = 19, scale = 2)
    var registrationFees: BigDecimal? = null

    @Column(name = "final_amount_due", precision = 19, scale = 2)
    var finalAmountDue: BigDecimal? = null

    @Column(name = "signature_observations", columnDefinition = "TEXT")
    var signatureObservations: String? = null
}

@Entity
@Table(name = "notary_appointments")
class NotaryAppointment : BaseEntity() {
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "assignment_id", nullable = false)
    lateinit var assignment: AcquisitionNotaryAssignment

    @Column(name = "appointment_at", nullable = false)
    lateinit var appointmentAt: LocalDateTime

    @Column(nullable = false, length = 255)
    lateinit var location: String

    @Column(columnDefinition = "TEXT")
    var notes: String? = null

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 40)
    var status: NotaryAppointmentStatus = NotaryAppointmentStatus.SCHEDULED
}
