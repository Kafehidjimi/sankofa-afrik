package com.sankofa.application.mapper

import com.sankofa.application.dto.response.PropertyResponse
import com.sankofa.application.dto.response.PropertyMediaResponse
import com.sankofa.domain.entity.Property
import java.math.BigDecimal
import java.math.RoundingMode
import com.fasterxml.jackson.module.kotlin.jacksonObjectMapper
import com.fasterxml.jackson.core.type.TypeReference

object PropertyMapper {
    private val mapper = jacksonObjectMapper()
    private fun parseDetails(value: String?): Map<String, Any?>? = try {
        value?.takeIf { it.isNotBlank() }?.let { mapper.readValue(it, object : TypeReference<Map<String, Any?>>() {}) }
    } catch (_: Exception) { null }

    fun toResponse(entity: Property): PropertyResponse {
        val fundingPercent = if (entity.fundingTarget != null && entity.fundingTarget!! > BigDecimal.ZERO && entity.fundingCollected != null) {
            entity.fundingCollected!!
                .multiply(BigDecimal(100))
                .divide(entity.fundingTarget, 0, RoundingMode.HALF_UP)
                .toInt()
        } else null

        val advanceAmount = entity.price.multiply(entity.advanceRate).divide(BigDecimal(100), 2, RoundingMode.HALF_UP)
        val initialRequiredAmount = entity.dossierFees.add(entity.notaryFees).add(advanceAmount)

        return PropertyResponse(
            id = entity.id,
            title = entity.title,
            description = entity.description,
            propertyType = entity.propertyType.name,
            operationType = entity.operationType.name,
            price = entity.price,
            surface = entity.surface,
            city = entity.city,
            district = entity.district,
            address = entity.address,
            latitude = entity.latitude,
            longitude = entity.longitude,
            status = entity.status.name,
            legalStatus = entity.legalStatus.name,
            mainImageUrl = entity.mainImageUrl,
            videoUrl = entity.videoUrl,
            details = parseDetails(entity.detailsJson),
            condition = entity.condition.name,
            eligibleCopropriete = entity.eligibleCopropriete,
            eligibleInvestissement = entity.eligibleInvestissement,
            bedrooms = entity.bedrooms,
            bathrooms = entity.bathrooms,
            parkingSpaces = entity.parkingSpaces,
            expectedRoi = entity.expectedRoi,
            dossierFees = entity.dossierFees,
            notaryFees = entity.notaryFees,
            advanceRate = entity.advanceRate,
            advanceAmount = advanceAmount,
            initialRequiredAmount = initialRequiredAmount,
            totalShares = entity.totalShares,
            availableShares = entity.availableShares,
            sharePrice = entity.sharePrice,
            fundingTarget = entity.fundingTarget,
            fundingCollected = entity.fundingCollected,
            fundingPercent = fundingPercent,
            monthlyContribution = entity.monthlyContribution,
            maxMembers = entity.maxMembers,
            membersCount = entity.membersCount,
            isFeatured = entity.isFeatured,
            isPublished = entity.isPublished,
            images = entity.media.filter { it.mediaType.name == "PHOTO" }.sortedBy { it.sortOrder }.map { it.fileUrl }.ifEmpty { entity.images.sortedBy { it.sortOrder }.map { it.url }.ifEmpty { entity.mainImageUrl?.let { listOf(it) } ?: emptyList() } },
            documents = entity.media.filter { it.mediaType.name == "DOCUMENT" }.sortedBy { it.sortOrder }.map { PropertyMediaResponse(it.id, it.mediaType.name, it.fileName, it.fileUrl, it.fileMime, it.fileSize, it.category, it.isPrimary, it.sortOrder) },
            photos = entity.media.filter { it.mediaType.name == "PHOTO" }.sortedBy { it.sortOrder }.map { PropertyMediaResponse(it.id, it.mediaType.name, it.fileName, it.fileUrl, it.fileMime, it.fileSize, it.category, it.isPrimary, it.sortOrder) }
        )
    }
}
