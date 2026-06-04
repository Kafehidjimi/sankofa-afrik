package com.sankofa.application.dto.request

import java.time.LocalDate
import java.util.UUID

data class CoproAssemblyCreateRequest(
    val coproprieteId: UUID,
    val title: String,
    val assemblyType: String = "ORDINARY",
    val meetingDate: LocalDate,
    val meetingTime: String? = null,
    val location: String? = null,
    val agenda: String? = null,
    val quorumRequired: Double = 50.0
)

data class CoproResolutionCreateRequest(
    val assemblyId: UUID,
    val title: String,
    val description: String? = null,
    val resolutionOrder: Int = 1
)

data class CoproAttendanceRequest(
    val assemblyId: UUID,
    val ownerId: UUID,
    val lotId: UUID? = null,
    val attendanceStatus: String = "PRESENT",
    val proxyName: String? = null
)

data class CoproVoteRequest(
    val resolutionId: UUID,
    val ownerId: UUID,
    val voteValue: String
)
