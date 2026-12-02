package com.sankofa.application.dto.request

import com.sankofa.domain.enums.PaymentMethod
import com.sankofa.domain.enums.PaymentType
import java.math.BigDecimal

data class PaymentCreateRequest(
    val userEmail: String,
    val paymentType: PaymentType,
    val paymentMethod: PaymentMethod,
    val amount: BigDecimal
)

data class PaymentConfirmRequest(
    val reference: String
)
