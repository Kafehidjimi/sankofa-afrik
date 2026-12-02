package com.sankofa.application.dto.response

import java.math.BigDecimal
import java.time.LocalDateTime
import java.util.UUID

data class NotaryResponse(
    val id: UUID,
    val userId: UUID?,
    val firstName: String,
    val lastName: String,
    val fullName: String,
    val email: String,
    val phone: String,
    val officeName: String,
    val licenseNumber: String,
    val address: String?,
    val city: String?,
    val signatureUrl: String?,
    val status: String,
    val createdAt: LocalDateTime
)

data class NotaryAssignmentResponse(
    val id: UUID,
    val purchaseId: UUID,
    val propertyId: UUID,
    val propertyTitle: String,
    val clientName: String,
    val clientEmail: String,
    val clientPhone: String,
    val totalAmount: BigDecimal,
    val paidAmount: BigDecimal,
    val purchaseStatus: String,
    val notaryId: UUID,
    val notaryName: String,
    val notaryEmail: String,
    val assignmentStatus: String,
    val assignedAt: LocalDateTime,
    val notes: String?,
    val contractReference: String?,
    val contractUrl: String?,
    val signedAt: LocalDateTime?,
    val finalPaymentUnlocked: Boolean,
    val finalSaleAmount: BigDecimal?,
    val notaryFees: BigDecimal?,
    val registrationFees: BigDecimal?,
    val finalAmountDue: BigDecimal?,
    val remainingAmount: BigDecimal?,
    val signatureObservations: String?
)

data class NotaryAppointmentResponse(
    val id: UUID,
    val assignmentId: UUID,
    val appointmentAt: LocalDateTime,
    val location: String,
    val notes: String?,
    val status: String,
    val clientName: String,
    val propertyTitle: String
)

data class AdminNotaryDossierResponse(
    val purchaseId: UUID,
    val propertyId: UUID,
    val propertyTitle: String,
    val clientName: String,
    val clientEmail: String,
    val totalAmount: BigDecimal,
    val paidAmount: BigDecimal,
    val purchaseStatus: String,
    val assigned: Boolean,
    val assignmentId: UUID?,
    val notaryName: String?,
    val assignmentStatus: String?
)
