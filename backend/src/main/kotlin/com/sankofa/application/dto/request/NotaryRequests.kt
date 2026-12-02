package com.sankofa.application.dto.request

import com.sankofa.domain.entity.NotaryAssignmentStatus
import com.sankofa.domain.entity.NotaryAppointmentStatus
import com.sankofa.domain.entity.NotaryStatus
import java.math.BigDecimal
import java.time.LocalDateTime
import java.util.UUID

data class NotaryCreateRequest(
    val firstName: String,
    val lastName: String,
    val email: String,
    val phone: String,
    val officeName: String,
    val licenseNumber: String,
    val address: String? = null,
    val city: String? = null,
    val signatureUrl: String? = null,
    val createAccount: Boolean = true,
    val password: String? = null
)

data class NotaryUpdateRequest(
    val firstName: String? = null,
    val lastName: String? = null,
    val phone: String? = null,
    val officeName: String? = null,
    val licenseNumber: String? = null,
    val address: String? = null,
    val city: String? = null,
    val signatureUrl: String? = null,
    val status: NotaryStatus? = null
)

data class AssignNotaryRequest(
    val purchaseId: UUID,
    val notaryId: UUID,
    val notes: String? = null
)

data class UpdateAssignmentStatusRequest(
    val status: NotaryAssignmentStatus,
    val notes: String? = null
)

data class SignNotaryAssignmentRequest(
    val finalSaleAmount: BigDecimal,
    val notaryFees: BigDecimal = BigDecimal.ZERO,
    val registrationFees: BigDecimal = BigDecimal.ZERO,
    val observations: String? = null
)

data class CreateNotaryAppointmentRequest(
    val assignmentId: UUID,
    val appointmentAt: LocalDateTime,
    val location: String,
    val notes: String? = null
)

data class UpdateNotaryAppointmentStatusRequest(
    val status: NotaryAppointmentStatus
)
