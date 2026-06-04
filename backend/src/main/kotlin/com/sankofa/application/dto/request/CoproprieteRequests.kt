package com.sankofa.application.dto.request

import com.sankofa.domain.enums.*
import java.math.BigDecimal
import java.time.LocalDate
import java.util.UUID

data class CoproprieteCreateRequest(
    val name: String,
    val description: String? = null,
    val address: String? = null,
    val city: String? = null,
    val commune: String? = null,
    val sourcePropertyId: UUID? = null,
    val syndicName: String? = null,
    val bankAccountLabel: String? = null,
    val bankAccountNumber: String? = null,
    val managementFee: BigDecimal = BigDecimal.ZERO
)

data class CoproprietaireCreateRequest(
    val fullName: String,
    val email: String? = null,
    val phone: String? = null,
    val address: String? = null,
    val idDocumentUrl: String? = null
)

data class CoproprieteLotCreateRequest(
    val coproprieteId: UUID,
    val ownerId: UUID? = null,
    val sourcePropertyId: UUID? = null,
    val lotReference: String,
    val lotType: String = "APPARTEMENT",
    val floorLabel: String? = null,
    val surface: BigDecimal? = null,
    val quotePart: BigDecimal = BigDecimal.ZERO,
    val lotValue: BigDecimal = BigDecimal.ZERO,
    val currentValue: BigDecimal = BigDecimal.ZERO,
    val estimatedRent: BigDecimal = BigDecimal.ZERO,
    val monthlyCharge: BigDecimal = BigDecimal.ZERO
)

data class CoproprieteChargeCreateRequest(
    val coproprieteId: UUID,
    val title: String,
    val description: String? = null,
    val chargeType: CoproChargeType = CoproChargeType.RECURRENT,
    val frequency: CoproChargeFrequency = CoproChargeFrequency.MONTHLY,
    val amount: BigDecimal,
    val dueDay: Int = 5
)

data class GenerateFundCallRequest(
    val coproprieteId: UUID,
    val periodLabel: String,
    val dueDate: LocalDate
)

data class CoproPaymentDeclareRequest(
    val fundCallLineId: UUID? = null,
    val coproprieteId: UUID,
    val lotId: UUID? = null,
    val ownerId: UUID? = null,
    val amount: BigDecimal,
    val paymentMethod: PaymentMethod,
    val proofUrl: String? = null
)

data class CoproPaymentValidateRequest(
    val reference: String,
    val validatedBy: String = "ADMIN"
)
