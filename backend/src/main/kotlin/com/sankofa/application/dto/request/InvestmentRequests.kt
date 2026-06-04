package com.sankofa.application.dto.request

import java.math.BigDecimal
import java.util.UUID

data class InvestmentProjectCreateRequest(
    val propertyId: UUID? = null,
    val title: String,
    val description: String? = null,
    val projectType: String,
    val location: String? = null,
    val city: String? = null,
    val status: String = "OPEN",
    val targetAmount: BigDecimal = BigDecimal.ZERO,
    val minimumTicket: BigDecimal = BigDecimal.ZERO,
    val totalParts: Int? = null,
    val sharePrice: BigDecimal? = null,
    val expectedRoi: BigDecimal? = null,
    val projectSurfaceHectares: BigDecimal? = null,
    val workNature: String? = null,
    val lotRewardRule: String? = null,
    val promisedLotCount: BigDecimal? = null,
    val promisedLotSurface: BigDecimal? = null,
    val estimatedDeliveryDelay: String? = null,
    val guaranteeTerms: String? = null,
    val coverImageUrl: String? = null
)

data class InvestmentSubscriptionRequest(
    val opportunityId: UUID,
    val investorName: String,
    val investorEmail: String? = null,
    val investorPhone: String? = null,
    val amount: BigDecimal,
    val partsCount: Int = 0,
    val promisedLots: BigDecimal = BigDecimal.ZERO,
    val promisedSurface: BigDecimal = BigDecimal.ZERO
)

data class InvestmentPaymentRequest(
    val subscriptionId: UUID,
    val amount: BigDecimal,
    val paymentMethod: String,
    val proofUrl: String? = null
)

data class InvestmentPaymentValidateRequest(
    val reference: String,
    val validatedBy: String = "ADMIN"
)


data class InvestmentProjectUpdateRequest(
    val propertyId: UUID? = null,
    val title: String? = null,
    val description: String? = null,
    val projectType: String? = null,
    val location: String? = null,
    val city: String? = null,
    val status: String? = null,
    val targetAmount: BigDecimal? = null,
    val minimumTicket: BigDecimal? = null,
    val totalParts: Int? = null,
    val availableParts: Int? = null,
    val sharePrice: BigDecimal? = null,
    val expectedRoi: BigDecimal? = null,
    val projectSurfaceHectares: BigDecimal? = null,
    val workNature: String? = null,
    val lotRewardRule: String? = null,
    val promisedLotCount: BigDecimal? = null,
    val promisedLotSurface: BigDecimal? = null,
    val estimatedDeliveryDelay: String? = null,
    val guaranteeTerms: String? = null,
    val coverImageUrl: String? = null
)
