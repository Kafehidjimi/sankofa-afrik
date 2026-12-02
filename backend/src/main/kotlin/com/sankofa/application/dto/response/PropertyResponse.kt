package com.sankofa.application.dto.response

import java.math.BigDecimal
import java.util.UUID

data class PropertyResponse(
    val id: UUID?,
    val title: String,
    val description: String?,
    val propertyType: String,
    val operationType: String,
    val price: BigDecimal,
    val surface: BigDecimal?,
    val city: String?,
    val district: String?,
    val address: String?,
    val latitude: BigDecimal?,
    val longitude: BigDecimal?,
    val status: String,
    val legalStatus: String,
    val mainImageUrl: String?,
    val videoUrl: String?,
    val details: Map<String, Any?>?,
    val condition: String,
    val eligibleCopropriete: Boolean,
    val eligibleInvestissement: Boolean,
    val bedrooms: Int?,
    val bathrooms: Int?,
    val parkingSpaces: Int?,
    val expectedRoi: BigDecimal?,
    val dossierFees: BigDecimal,
    val notaryFees: BigDecimal,
    val advanceRate: BigDecimal,
    val advanceAmount: BigDecimal,
    val initialRequiredAmount: BigDecimal,
    val totalShares: Int?,
    val availableShares: Int?,
    val sharePrice: BigDecimal?,
    val fundingTarget: BigDecimal?,
    val fundingCollected: BigDecimal?,
    val fundingPercent: Int?,
    val monthlyContribution: BigDecimal?,
    val maxMembers: Int?,
    val membersCount: Int?,
    val isFeatured: Boolean,
    val isPublished: Boolean,
    val images: List<String> = emptyList(),
    val documents: List<PropertyMediaResponse> = emptyList(),
    val photos: List<PropertyMediaResponse> = emptyList()
)

data class PropertyMediaResponse(
    val id: UUID?,
    val mediaType: String,
    val fileName: String,
    val fileUrl: String,
    val fileMime: String?,
    val fileSize: Long?,
    val category: String?,
    val isPrimary: Boolean,
    val sortOrder: Int
)

data class MarketplaceStatsResponse(
    val total: Long,
    val directPurchase: Long,
    val coownership: Long,
    val investment: Long,
    val tontine: Long
)
