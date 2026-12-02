package com.sankofa.application.dto.response

import java.math.BigDecimal
import java.util.UUID

data class ReservationResponse(
    val id: UUID,
    val propertyId: UUID,
    val propertyTitle: String,
    val reservationAmount: BigDecimal,
    val status: String,
    val paymentReference: String?
)

data class PurchaseResponse(
    val id: UUID,
    val dossierReference: String,
    val propertyId: UUID,
    val propertyTitle: String,
    val totalAmount: BigDecimal,
    val dossierFees: BigDecimal,
    val notaryFees: BigDecimal,
    val advanceAmount: BigDecimal,
    val initialRequiredAmount: BigDecimal,
    val initialPaidAmount: BigDecimal,
    val paidAmount: BigDecimal,
    val remainingAmount: BigDecimal,
    val acquisitionMode: String,
    val status: String,
    val escrow: EscrowAccountResponse?,
    val paymentReference: String?
)

data class EscrowAccountResponse(
    val id: UUID,
    val escrowReference: String,
    val purchaseId: UUID,
    val dossierReference: String,
    val propertyTitle: String,
    val totalExpectedAmount: BigDecimal,
    val totalPaidAmount: BigDecimal,
    val acquisitionPaidAmount: BigDecimal,
    val feesPaidAmount: BigDecimal,
    val remainingAmount: BigDecimal,
    val status: String
)
