package com.sankofa.application.dto.request

import java.math.BigDecimal
import java.util.UUID

data class PropertyCollectiveSubscriptionRequest(
    val propertyId: UUID,
    val subscriberName: String,
    val subscriberEmail: String? = null,
    val subscriberPhone: String? = null,
    val amount: BigDecimal = BigDecimal.ZERO,
    val partsCount: Int = 0,
    val paymentMethod: String? = null,
    val proofUrl: String? = null
)

data class PropertyCollectivePaymentValidateRequest(
    val reference: String,
    val validatedBy: String = "ADMIN"
)
