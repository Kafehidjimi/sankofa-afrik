package com.sankofa.application.dto.response

import java.math.BigDecimal
import java.util.UUID

data class PaymentResponse(
    val id: UUID,
    val reference: String,
    val amount: BigDecimal,
    val paymentType: String,
    val paymentMethod: String,
    val status: String,
    val canConfirm: Boolean,
    val blockedReason: String?,
    val proofUrl: String? = null,
    val externalTransactionId: String? = null,
    val dossierReference: String? = null,
    val escrowReference: String? = null,
    val propertyTitle: String? = null,
    val clientEmail: String? = null,
    val clientName: String? = null
)
