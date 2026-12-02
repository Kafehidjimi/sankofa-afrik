package com.sankofa.application.service

import com.sankofa.application.dto.request.PaymentConfirmRequest
import com.sankofa.application.dto.request.PaymentCreateRequest
import com.sankofa.application.dto.response.PaymentResponse
import com.sankofa.domain.dao.EscrowTransactionDao
import com.sankofa.domain.dao.PaymentDao
import com.sankofa.domain.dao.UserDao
import com.sankofa.domain.entity.EscrowTransaction
import com.sankofa.domain.entity.Payment
import com.sankofa.domain.enums.EscrowStatus
import com.sankofa.domain.enums.EscrowTransactionType
import com.sankofa.domain.enums.PaymentStatus
import com.sankofa.domain.enums.PaymentType
import com.sankofa.domain.enums.PurchaseStatus
import jakarta.enterprise.context.ApplicationScoped
import jakarta.transaction.Transactional
import jakarta.ws.rs.NotFoundException
import java.math.BigDecimal

@ApplicationScoped
class PaymentService(
    private val paymentDao: PaymentDao,
    private val userDao: UserDao,
    private val escrowTransactionDao: EscrowTransactionDao,
    private val auditService: AuditService
) {
    @Transactional
    fun create(request: PaymentCreateRequest): PaymentResponse {
        val user = userDao.findByEmail(request.userEmail.trim().lowercase()) ?: throw NotFoundException("Utilisateur introuvable")
        val payment = Payment().apply {
            this.user = user
            this.paymentType = request.paymentType
            this.paymentMethod = request.paymentMethod
            this.amount = request.amount
            this.reference = generateReference()
            this.status = PaymentStatus.PENDING
        }
        paymentDao.persist(payment)
        auditService.log("CLIENT", user.id, "PAYMENT_DECLARED", "PAYMENT", payment.id, "Paiement déclaré ${payment.reference}")
        return toResponse(payment)
    }

    @Transactional
    fun confirm(request: PaymentConfirmRequest): PaymentResponse {
        val payment = paymentDao.findByReference(request.reference) ?: throw NotFoundException("Paiement introuvable")
        if (payment.status != PaymentStatus.SUCCESS) {
            payment.status = PaymentStatus.SUCCESS
            applyPaymentToEscrow(payment)
            paymentDao.persist(payment)
            auditService.log("ADMIN", null, "PAYMENT_CONFIRMED", "PAYMENT", payment.id, "Paiement confirmé ${payment.reference}")
        }
        return toResponse(payment)
    }

    private fun applyPaymentToEscrow(payment: Payment) {
        val purchase = payment.purchase ?: return
        val amount = payment.amount

        if (payment.paymentType == PaymentType.INITIAL_FEES) {
            purchase.initialPaidAmount = purchase.initialPaidAmount.add(amount)

            val feesRequired = purchase.dossierFees.add(purchase.notaryFees)
            val acquisitionPart = purchase.initialPaidAmount.subtract(feesRequired).max(BigDecimal.ZERO)
                .min(purchase.advanceAmount)
            purchase.paidAmount = acquisitionPart
            purchase.remainingAmount = purchase.totalAmount.subtract(purchase.paidAmount).max(BigDecimal.ZERO)

            if (purchase.initialPaidAmount >= purchase.initialRequiredAmount) {
                purchase.status = PurchaseStatus.PAIEMENT_INITIAL_VALIDE
            } else {
                purchase.status = PurchaseStatus.PAIEMENT_INITIAL_PARTIEL
            }
        }

        val escrow = payment.escrowAccount ?: return

        if (payment.paymentType != PaymentType.INITIAL_FEES) {
            escrow.acquisitionPaidAmount = escrow.acquisitionPaidAmount.add(amount)
            escrow.totalPaidAmount = escrow.totalPaidAmount.add(amount)
            purchase.paidAmount = purchase.paidAmount.add(amount)
            purchase.remainingAmount = purchase.totalAmount.subtract(purchase.paidAmount).max(BigDecimal.ZERO)
        } else {
            escrow.totalPaidAmount = purchase.paidAmount
            escrow.acquisitionPaidAmount = purchase.paidAmount
            escrow.feesPaidAmount = purchase.dossierFees.add(purchase.notaryFees)
        }

        escrow.remainingAmount = escrow.totalExpectedAmount.subtract(escrow.totalPaidAmount).max(BigDecimal.ZERO)

        if (purchase.remainingAmount.compareTo(BigDecimal.ZERO) == 0 || escrow.remainingAmount.compareTo(BigDecimal.ZERO) == 0) {
            purchase.status = PurchaseStatus.SOLDE_A_ZERO
            escrow.status = EscrowStatus.SOLDE_A_ZERO
        } else {
            escrow.status = EscrowStatus.EN_COURS
            if (purchase.status == PurchaseStatus.PAIEMENT_INITIAL_VALIDE || purchase.status == PurchaseStatus.AFFECTE_NOTAIRE || purchase.status == PurchaseStatus.DOSSIER_VALIDE) {
                purchase.status = PurchaseStatus.PLAN_PAIEMENT_ACTIF
            }
        }

        escrowTransactionDao.persist(EscrowTransaction().apply {
            this.escrowAccount = escrow
            this.payment = payment
            this.transactionType = EscrowTransactionType.CREDIT
            this.amount = amount
            this.label = "Paiement ${payment.paymentType.name} - ${payment.reference}"
        })
    }

    fun mine(email: String): List<PaymentResponse> {
        val user = userDao.findByEmail(email.trim().lowercase()) ?: throw NotFoundException("Utilisateur introuvable")
        // Côté client : affichage uniquement. Le client ne confirme jamais lui-même un paiement.
        return paymentDao.findByUser(user.id!!).map { toResponse(it, clientView = true) }
    }

    fun adminList(): List<PaymentResponse> =
        paymentDao.findAllForAdmin().map { toResponse(it, clientView = false) }

    fun toResponse(payment: Payment, clientView: Boolean = false): PaymentResponse {
        val isPending = payment.status != PaymentStatus.SUCCESS
        val requiresAdminValidation = payment.paymentMethod == com.sankofa.domain.enums.PaymentMethod.CASH ||
            payment.paymentMethod == com.sankofa.domain.enums.PaymentMethod.BANK_TRANSFER ||
            !payment.proofUrl.isNullOrBlank()

        val canConfirm = !clientView && isPending && requiresAdminValidation
        val blockedReason = when {
            payment.status == PaymentStatus.SUCCESS -> null
            clientView -> "En attente de validation administrative"
            !requiresAdminValidation -> "Validation automatique prévue par API Mobile Money"
            else -> null
        }

        val purchase = payment.purchase
        val buyer = payment.user

        return PaymentResponse(
            id = payment.id!!,
            reference = payment.reference,
            amount = payment.amount,
            paymentType = payment.paymentType.name,
            paymentMethod = payment.paymentMethod.name,
            status = payment.status.name,
            canConfirm = canConfirm,
            blockedReason = blockedReason,
            proofUrl = payment.proofUrl,
            externalTransactionId = payment.externalTransactionId,
            dossierReference = purchase?.dossierReference,
            escrowReference = payment.escrowAccount?.escrowReference,
            propertyTitle = purchase?.property?.title,
            clientEmail = buyer.email,
            clientName = "${buyer.firstName} ${buyer.lastName}".trim()
        )
    }

    fun generateReference(): String = "SAF-${System.currentTimeMillis()}"
}
