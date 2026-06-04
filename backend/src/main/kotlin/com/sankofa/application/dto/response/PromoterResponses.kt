package com.sankofa.application.dto.response

import java.util.UUID


data class PromoterResponse(
    val id: UUID,
    val name: String,
    val phone: String?,
    val email: String?,
    val address: String?,
    val status: String
)
