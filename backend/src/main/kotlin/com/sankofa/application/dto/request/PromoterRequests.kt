package com.sankofa.application.dto.request



data class PromoterRequest(
    val name: String,
    val phone: String?,
    val email: String?,
    val address: String?
)
