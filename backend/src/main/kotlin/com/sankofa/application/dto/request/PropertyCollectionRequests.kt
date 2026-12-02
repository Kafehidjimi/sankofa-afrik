package com.sankofa.application.dto.request

import java.math.BigDecimal
import java.util.UUID

data class PropertyCollectionSubscriptionRequest(
    val propertyId: UUID,
    val userName: String,
    val userEmail: String? = null,
    val userPhone: String? = null,
    val amount: BigDecimal,
    val partsCount: Int = 0,
    val percentRequested: BigDecimal = BigDecimal.ZERO,
    val paymentMethod: String? = null,
    val proofUrl: String? = null
)
