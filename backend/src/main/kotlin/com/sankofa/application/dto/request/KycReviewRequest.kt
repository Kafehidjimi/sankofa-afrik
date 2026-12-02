package com.sankofa.application.dto.request

data class KycReviewRequest(
    val reviewerEmail: String,
    val reason: String? = null
)
