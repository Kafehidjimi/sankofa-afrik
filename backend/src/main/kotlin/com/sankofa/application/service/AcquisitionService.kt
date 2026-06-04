package com.sankofa.application.service

import com.sankofa.application.dto.request.EscrowPaymentRequest
import com.sankofa.application.dto.request.PurchaseCreateRequest
import com.sankofa.application.dto.request.ReservationCreateRequest
import com.sankofa.application.dto.response.EscrowAccountResponse
import com.sankofa.application.dto.response.PurchaseResponse
import com.sankofa.application.dto.response.ReservationResponse
import com.sankofa.domain.dao.*
import com.sankofa.domain.entity.*
import com.sankofa.domain.enums.*
import jakarta.enterprise.context.ApplicationScoped
import jakarta.transaction.Transactional
import jakarta.ws.rs.BadRequestException
import jakarta.ws.rs.NotFoundException
import java.math.BigDecimal
import java.math.RoundingMode
import java.time.LocalDate
import java.util.UUID

@ApplicationScoped
class AcquisitionService(
    private val reservationDao: PropertyReservationDao,
    private val purchaseDao: PropertyPurchaseDao,
    private val propertyDao: PropertyDao,
    private val userDao: UserDao,
    private val paymentDao: PaymentDao,
    private val paymentService: PaymentService,
    private val escrowAccountDao: EscrowAccountDao,
    private val escrowTransactionDao: EscrowTransactionDao,
    private val paymentScheduleDao: PaymentScheduleDao,
    private val paymentInstallmentDao: PaymentInstallmentDao,
    private val auditService: AuditService
) {

    private fun ensureKycApproved(userId: UUID) {
        val user = userDao.findById(userId) ?: throw BadRequestException("Utilisateur introuvable")
        if (user.kycStatus != KycStatus.APPROVED) {
            throw BadRequestException("KYC incomplet. Veuillez faire valider tous vos documents obligatoires avant d’acheter.")
        }
    }

    @Transactional
    fun reserve(request: ReservationCreateRequest): ReservationResponse {
        val user = userDao.findByEmail(request.userEmail.trim().lowercase()) ?: throw NotFoundException("Utilisateur introuvable")
        ensureKycApproved(user.id!!)
        val property = propertyDao.findById(request.propertyId) ?: throw NotFoundException("Bien introuvable")
        val reservation = PropertyReservation().apply {
            this.user = user
            this.property = property
            this.reservationAmount = request.reservationAmount
            this.status = ReservationStatus.PENDING
        }
        reservationDao.persist(reservation)
        val payment = Payment().apply {
            this.user = user
            this.paymentType = PaymentType.RESERVATION
            this.paymentMethod = request.paymentMethod
            this.amount = request.reservationAmount
            this.reference = paymentService.generateReference()
            this.status = PaymentStatus.PENDING
        }
        paymentDao.persist(payment)
        auditService.log("CLIENT", user.id, "RESERVATION_CREATED", "PROPERTY_RESERVATION", reservation.id, "Réservation créée pour ${property.title}")
        return reservation.toResponse(payment.reference)
    }

    @Transactional
    fun createPurchase(request: PurchaseCreateRequest): PurchaseResponse {
        val user = userDao.findByEmail(request.userEmail.trim().lowercase()) ?: throw NotFoundException("Utilisateur introuvable")
        ensureKycApproved(user.id!!)
        val property = propertyDao.findById(request.propertyId) ?: throw NotFoundException("Bien introuvable")
        val total = property.price
        val dossierFees = property.dossierFees
        val notaryFees = property.notaryFees
        val advance = total.multiply(property.advanceRate).divide(BigDecimal(100), 2, RoundingMode.HALF_UP)
        val initialRequired = dossierFees.add(notaryFees).add(advance)
        val acquisitionRemaining = total.subtract(advance).max(BigDecimal.ZERO)

        val purchase = PropertyPurchase().apply {
            this.buyer = user
            this.property = property
            this.totalAmount = total
            this.dossierReference = generateDossierReference()
            this.dossierFees = dossierFees
            this.notaryFees = notaryFees
            this.advanceAmount = advance
            this.initialRequiredAmount = initialRequired
            this.initialPaidAmount = BigDecimal.ZERO
            this.paidAmount = BigDecimal.ZERO
            this.remainingAmount = total
            this.acquisitionMode = request.acquisitionMode
            this.status = PurchaseStatus.EN_ATTENTE_PAIEMENT_INITIAL
        }
        purchaseDao.persist(purchase)

        // Le compte séquestre n’est pas créé à la réservation.
        // Il sera ouvert après affectation/validation notaire et validation du paiement initial obligatoire.

        if (request.acquisitionMode == AcquisitionMode.INSTALLMENT && request.scheduleMonths != null && request.scheduleMonths > 0) {
            createSchedule(purchase, request.scheduleMonths, acquisitionRemaining)
        }

        property.status = PropertyStatus.RESERVED
        propertyDao.persist(property)

        val initialPayment = Payment().apply {
            this.user = user
            this.purchase = purchase
            this.paymentType = PaymentType.INITIAL_FEES
            this.paymentMethod = request.paymentMethod
            this.amount = initialRequired
            this.reference = paymentService.generateReference()
            this.status = PaymentStatus.PENDING
        }
        paymentDao.persist(initialPayment)
        auditService.log("CLIENT", user.id, "ACQUISITION_FILE_CREATED", "PROPERTY_PURCHASE", purchase.id, "Dossier ${purchase.dossierReference} créé en attente du paiement initial")
        return purchase.toResponse(initialPayment.reference, null)
    }

    @Transactional
    fun createEscrowPayment(request: EscrowPaymentRequest): PurchaseResponse {
        val user = userDao.findByEmail(request.userEmail.trim().lowercase()) ?: throw NotFoundException("Utilisateur introuvable")
        val purchase = purchaseDao.findById(request.purchaseId) ?: throw NotFoundException("Dossier introuvable")
        if (purchase.buyer.id != user.id) throw BadRequestException("Ce dossier ne vous appartient pas")
        val escrow = escrowAccountDao.findByPurchase(purchase.id!!) ?: throw NotFoundException("Compte séquestre introuvable")
        val paymentType = when (request.paymentType.uppercase()) {
            "CASH", "CASH_PAYMENT" -> PaymentType.CASH_PAYMENT
            "FINAL", "FINAL_PAYMENT" -> PaymentType.FINAL_PAYMENT
            "ADVANCE" -> PaymentType.ADVANCE
            else -> PaymentType.INSTALLMENT
        }
        val payment = Payment().apply {
            this.user = user
            this.purchase = purchase
            this.escrowAccount = escrow
            this.paymentType = paymentType
            this.paymentMethod = request.paymentMethod
            this.amount = request.amount
            this.reference = paymentService.generateReference()
            this.status = PaymentStatus.PENDING
            this.proofUrl = request.proofUrl
            this.externalTransactionId = request.externalTransactionId
        }
        paymentDao.persist(payment)
        auditService.log("CLIENT", user.id, "ESCROW_PAYMENT_DECLARED", "PAYMENT", payment.id, "Versement déclaré sur ${escrow.escrowReference}")
        return purchase.toResponse(payment.reference, escrow)
    }

    @Transactional
    fun openEscrowForPurchase(purchaseId: UUID): EscrowAccountResponse {
        val purchase = purchaseDao.findById(purchaseId) ?: throw NotFoundException("Dossier introuvable")
        val existing = escrowAccountDao.findByPurchase(purchase.id!!)
        if (existing != null) return existing.toResponse()

        val escrow = EscrowAccount().apply {
            this.purchase = purchase
            this.user = purchase.buyer
            this.escrowReference = generateEscrowReference(purchase.dossierReference)
            // Le compte séquestre suit le prix du bien uniquement.
            // Les frais de dossier et de notaire sont réglés avant ouverture du séquestre
            // et restent visibles séparément dans feesPaidAmount.
            this.totalExpectedAmount = purchase.totalAmount
            this.totalPaidAmount = purchase.paidAmount
            this.acquisitionPaidAmount = purchase.paidAmount
            this.feesPaidAmount = purchase.dossierFees.add(purchase.notaryFees)
            this.remainingAmount = purchase.totalAmount.subtract(purchase.paidAmount).max(BigDecimal.ZERO)
            this.status = EscrowStatus.FONDS_EN_SEQUESTRE
        }
        escrowAccountDao.persist(escrow)
        auditService.log("SYSTEM", null, "ESCROW_OPENED", "ESCROW_ACCOUNT", escrow.id, "Compte séquestre ${escrow.escrowReference} ouvert pour ${purchase.dossierReference}")
        return escrow.toResponse()
    }

    fun myReservations(email: String): List<ReservationResponse> {
        val user = userDao.findByEmail(email.trim().lowercase()) ?: throw NotFoundException("Utilisateur introuvable")
        return reservationDao.findByUser(user.id!!).map { it.toResponse(null) }
    }

    fun myPurchases(email: String): List<PurchaseResponse> {
        val user = userDao.findByEmail(email.trim().lowercase()) ?: throw NotFoundException("Utilisateur introuvable")
        return purchaseDao.findByBuyer(user.id!!).map { it.toResponse(null, escrowAccountDao.findByPurchase(it.id!!)) }
    }

    fun myEscrowAccounts(email: String): List<EscrowAccountResponse> {
        val user = userDao.findByEmail(email.trim().lowercase()) ?: throw NotFoundException("Utilisateur introuvable")
        return escrowAccountDao.findByUser(user.id!!).map { it.toResponse() }
    }

    private fun createSchedule(purchase: PropertyPurchase, months: Int, amount: BigDecimal) {
        val monthly = amount.divide(BigDecimal(months), 2, RoundingMode.HALF_UP)
        val schedule = PaymentSchedule().apply {
            this.purchase = purchase
            this.monthsCount = months
            this.monthlyAmount = monthly
            this.totalScheduledAmount = amount
            this.status = "ACTIVE"
        }
        paymentScheduleDao.persist(schedule)
        val start = LocalDate.now().plusMonths(1)
        for (i in 0 until months) {
            paymentInstallmentDao.persist(PaymentInstallment().apply {
                this.schedule = schedule
                this.dueDate = start.plusMonths(i.toLong())
                this.dueAmount = if (i == months - 1) amount.subtract(monthly.multiply(BigDecimal(months - 1))) else monthly
                this.paidAmount = BigDecimal.ZERO
                this.status = InstallmentStatus.PENDING
            })
        }
    }

    private fun generateDossierReference(): String = "DOS-${System.currentTimeMillis()}"
    private fun generateEscrowReference(dossierReference: String): String = dossierReference.replace("DOS-", "ESC-")

    private fun PropertyReservation.toResponse(paymentReference: String?) = ReservationResponse(
        id = id!!,
        propertyId = property.id!!,
        propertyTitle = property.title,
        reservationAmount = reservationAmount,
        status = status.name,
        paymentReference = paymentReference
    )

    private fun PropertyPurchase.toResponse(paymentReference: String?, escrow: EscrowAccount?) = PurchaseResponse(
        id = id!!,
        dossierReference = dossierReference,
        propertyId = property.id!!,
        propertyTitle = property.title,
        totalAmount = totalAmount,
        dossierFees = dossierFees,
        notaryFees = notaryFees,
        advanceAmount = advanceAmount,
        initialRequiredAmount = initialRequiredAmount,
        initialPaidAmount = initialPaidAmount,
        paidAmount = paidAmount,
        remainingAmount = remainingAmount,
        acquisitionMode = acquisitionMode.name,
        status = status.name,
        escrow = escrow?.toResponse(),
        paymentReference = paymentReference
    )

    private fun EscrowAccount.toResponse() = EscrowAccountResponse(
        id = id!!,
        escrowReference = escrowReference,
        purchaseId = purchase.id!!,
        dossierReference = purchase.dossierReference,
        propertyTitle = purchase.property.title,
        totalExpectedAmount = totalExpectedAmount,
        totalPaidAmount = totalPaidAmount,
        acquisitionPaidAmount = acquisitionPaidAmount,
        feesPaidAmount = feesPaidAmount,
        remainingAmount = remainingAmount,
        status = status.name
    )
}
