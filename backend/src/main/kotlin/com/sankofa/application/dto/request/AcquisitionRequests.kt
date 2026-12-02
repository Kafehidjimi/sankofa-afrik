package com.sankofa.application.dto.request

import com.sankofa.domain.enums.AcquisitionMode
import com.sankofa.domain.enums.PaymentMethod
import java.math.BigDecimal
import java.util.UUID

data class ReservationCreateRequest(
    val propertyId: UUID,
    val userEmail: String,
    val reservationAmount: BigDecimal,
    val paymentMethod: PaymentMethod = PaymentMethod.WAVE
)

data class PurchaseCreateRequest(
    val propertyId: UUID,
    val userEmail: String,
    val totalAmount: BigDecimal? = null,
    val dossierFees: BigDecimal = BigDecimal("100000"),
    val notaryFees: BigDecimal = BigDecimal.ZERO,
    val advanceAmount: BigDecimal? = null,
    val acquisitionMode: AcquisitionMode = AcquisitionMode.UNDEFINED,
    val scheduleMonths: Int? = null,
    val paymentMethod: PaymentMethod = PaymentMethod.BANK_TRANSFER
)

data class EscrowPaymentRequest(
    val purchaseId: UUID,
    val userEmail: String,
    val amount: BigDecimal,
    val paymentMethod: PaymentMethod = PaymentMethod.BANK_TRANSFER,
    val paymentType: String = "INSTALLMENT",
    val proofUrl: String? = null,
    val externalTransactionId: String? = null
)
