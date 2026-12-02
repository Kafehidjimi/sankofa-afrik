package com.sankofa.application.dto.response

import java.math.BigDecimal
import java.time.LocalDate
import java.time.LocalDateTime
import java.util.UUID

data class CoproprieteResponse(
    val id: UUID,
    val reference: String,
    val name: String,
    val description: String?,
    val address: String?,
    val city: String?,
    val commune: String?,
    val syndicName: String,
    val bankAccountLabel: String?,
    val bankAccountNumber: String?,
    val managementFee: BigDecimal,
    val reserveFundBalance: BigDecimal,
    val status: String,
    val lotCount: Long = 0,
    val totalMonthlyCharges: BigDecimal = BigDecimal.ZERO
)

data class CoproprietaireResponse(
    val id: UUID,
    val fullName: String,
    val email: String?,
    val phone: String?,
    val address: String?,
    val status: String
)

data class CoproprieteLotResponse(
    val id: UUID,
    val coproprieteId: UUID,
    val coproprieteName: String,
    val ownerId: UUID?,
    val ownerName: String?,
    val ownerEmail: String?,
    val lotReference: String,
    val lotType: String,
    val floorLabel: String?,
    val surface: BigDecimal?,
    val quotePart: BigDecimal,
    val lotValue: BigDecimal,
    val currentValue: BigDecimal,
    val estimatedRent: BigDecimal,
    val monthlyCharge: BigDecimal,
    val status: String
)

data class CoproprieteChargeResponse(
    val id: UUID,
    val coproprieteId: UUID,
    val title: String,
    val description: String?,
    val chargeType: String,
    val frequency: String,
    val amount: BigDecimal,
    val dueDay: Int,
    val active: Boolean
)

data class CoproFundCallResponse(
    val id: UUID,
    val coproprieteId: UUID,
    val coproprieteName: String,
    val periodLabel: String,
    val dueDate: LocalDate,
    val totalAmount: BigDecimal,
    val status: String,
    val lines: List<CoproFundCallLineResponse> = emptyList()
)

data class CoproFundCallLineResponse(
    val id: UUID,
    val lotReference: String,
    val ownerName: String?,
    val ownerEmail: String?,
    val amount: BigDecimal,
    val paidAmount: BigDecimal,
    val remainingAmount: BigDecimal,
    val status: String
)

data class CoproPaymentResponse(
    val id: UUID,
    val reference: String,
    val coproprieteName: String,
    val lotReference: String?,
    val ownerName: String?,
    val ownerEmail: String?,
    val amount: BigDecimal,
    val paymentMethod: String,
    val proofUrl: String?,
    val status: String,
    val canValidate: Boolean,
    val validatedAt: LocalDateTime?,
    val validatedBy: String?
)

data class CoproDashboardResponse(
    val lots: List<CoproprieteLotResponse>,
    val fundCalls: List<CoproFundCallLineResponse>,
    val payments: List<CoproPaymentResponse>,
    val totalDue: BigDecimal,
    val totalPaid: BigDecimal,
    val totalRemaining: BigDecimal
)
