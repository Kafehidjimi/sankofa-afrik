package com.sankofa.application.service

import com.sankofa.application.dto.request.PropertyCreateRequest
import com.sankofa.application.dto.request.PropertyUpdateRequest
import com.sankofa.application.dto.response.MarketplaceStatsResponse
import com.sankofa.application.dto.response.PropertyResponse
import com.sankofa.application.mapper.PropertyMapper
import com.sankofa.domain.dao.PropertyDao
import com.sankofa.domain.entity.Property
import com.sankofa.domain.entity.PropertyMedia
import com.sankofa.domain.enums.OperationType
import com.sankofa.domain.enums.PropertyStatus
import com.sankofa.domain.enums.PropertyMediaType
import com.sankofa.infrastructure.exception.NotFoundException
import jakarta.enterprise.context.ApplicationScoped
import jakarta.transaction.Transactional
import java.math.BigDecimal
import java.util.UUID
import com.fasterxml.jackson.databind.ObjectMapper

@ApplicationScoped
class PropertyService(private val propertyDao: PropertyDao, private val objectMapper: ObjectMapper, private val investmentOpportunityService: InvestmentOpportunityService) {

    fun list(): List<PropertyResponse> = propertyDao.listAll().map(PropertyMapper::toResponse)

    fun marketplace(keyword: String?, operationType: OperationType?, city: String?, minPrice: BigDecimal?, maxPrice: BigDecimal?): List<PropertyResponse> =
        propertyDao.searchPublished(keyword, operationType, city, minPrice, maxPrice).map(PropertyMapper::toResponse)

    fun featured(): List<PropertyResponse> = propertyDao.findFeatured().map(PropertyMapper::toResponse)

    fun stats(): MarketplaceStatsResponse = MarketplaceStatsResponse(
        total = propertyDao.countPublished(),
        directPurchase = propertyDao.countByOperationType(OperationType.DIRECT_PURCHASE),
        coownership = propertyDao.countByOperationType(OperationType.COOWNERSHIP),
        investment = propertyDao.countByOperationType(OperationType.INVESTMENT),
        tontine = propertyDao.countByOperationType(OperationType.TONTINE)
    )

    fun get(id: UUID): PropertyResponse = PropertyMapper.toResponse(findEntity(id))

    @Transactional
    fun create(request: PropertyCreateRequest): PropertyResponse {
        val entity = Property().apply {
            title = request.title
            description = request.description
            propertyType = request.propertyType
            operationType = if (request.eligibleInvestissement) OperationType.INVESTMENT else request.operationType
            price = request.price
            surface = request.surface
            city = request.city
            district = request.district
            address = request.address
            latitude = request.latitude
            longitude = request.longitude
            mainImageUrl = request.mainImageUrl
            videoUrl = request.videoUrl
            detailsJson = request.details?.let { objectMapper.writeValueAsString(it) }
            condition = request.condition
            eligibleCopropriete = request.eligibleCopropriete
            eligibleInvestissement = request.eligibleInvestissement
            bedrooms = request.bedrooms
            bathrooms = request.bathrooms
            parkingSpaces = request.parkingSpaces
            expectedRoi = request.expectedRoi
            dossierFees = request.dossierFees
            notaryFees = request.notaryFees
            advanceRate = request.advanceRate
            totalShares = request.totalShares
            availableShares = request.availableShares
            sharePrice = request.sharePrice
            fundingTarget = request.fundingTarget
            fundingCollected = request.fundingCollected
            monthlyContribution = request.monthlyContribution
            maxMembers = request.maxMembers
            membersCount = request.membersCount
            isFeatured = request.isFeatured
            isPublished = request.isPublished
            status = if (request.isPublished) PropertyStatus.PUBLISHED else PropertyStatus.DRAFT
        }
        propertyDao.persist(entity)
        if (entity.eligibleInvestissement) investmentOpportunityService.ensureProjectFromProperty(entity.id!!)
        return PropertyMapper.toResponse(entity)
    }

    @Transactional
    fun update(id: UUID, request: PropertyUpdateRequest): PropertyResponse {
        val entity = findEntity(id)
        request.title?.let { entity.title = it }
        request.propertyType?.let { entity.propertyType = it }
        request.operationType?.let { entity.operationType = it }
        request.description?.let { entity.description = it }
        request.price?.let { entity.price = it }
        request.surface?.let { entity.surface = it }
        request.city?.let { entity.city = it }
        request.district?.let { entity.district = it }
        request.address?.let { entity.address = it }
        request.mainImageUrl?.let { entity.mainImageUrl = it }
        request.videoUrl?.let { entity.videoUrl = it }
        request.details?.let { entity.detailsJson = objectMapper.writeValueAsString(it) }
        request.condition?.let { entity.condition = it }
        request.eligibleCopropriete?.let { entity.eligibleCopropriete = it }
        request.eligibleInvestissement?.let { entity.eligibleInvestissement = it }
        request.bedrooms?.let { entity.bedrooms = it }
        request.bathrooms?.let { entity.bathrooms = it }
        request.parkingSpaces?.let { entity.parkingSpaces = it }
        request.expectedRoi?.let { entity.expectedRoi = it }
        request.dossierFees?.let { entity.dossierFees = it }
        request.notaryFees?.let { entity.notaryFees = it }
        request.advanceRate?.let { entity.advanceRate = it }
        request.totalShares?.let { entity.totalShares = it }
        request.availableShares?.let { entity.availableShares = it }
        request.sharePrice?.let { entity.sharePrice = it }
        request.fundingTarget?.let { entity.fundingTarget = it }
        request.fundingCollected?.let { entity.fundingCollected = it }
        request.monthlyContribution?.let { entity.monthlyContribution = it }
        request.maxMembers?.let { entity.maxMembers = it }
        request.membersCount?.let { entity.membersCount = it }
        request.isFeatured?.let { entity.isFeatured = it }
        request.isPublished?.let {
            entity.isPublished = it
            entity.status = if (it) PropertyStatus.PUBLISHED else PropertyStatus.DRAFT
        }
        if (entity.eligibleInvestissement) {
            entity.operationType = OperationType.INVESTMENT
            investmentOpportunityService.ensureProjectFromProperty(entity.id!!)
        }
        return PropertyMapper.toResponse(entity)
    }

    @Transactional
    fun addMedia(id: UUID, mediaType: PropertyMediaType, fileName: String, fileUrl: String, fileMime: String?, fileSize: Long?, category: String?, isPrimary: Boolean): PropertyResponse {
        val property = findEntity(id)
        if (isPrimary && mediaType == PropertyMediaType.PHOTO) {
            property.media.filter { it.mediaType == PropertyMediaType.PHOTO }.forEach { it.isPrimary = false }
            property.mainImageUrl = fileUrl
        }
        val nextOrder = (property.media.maxOfOrNull { it.sortOrder } ?: -1) + 1
        val media = PropertyMedia().apply {
            this.property = property
            this.mediaType = mediaType
            this.fileName = fileName
            this.fileUrl = fileUrl
            this.fileMime = fileMime
            this.fileSize = fileSize
            this.category = category
            this.isPrimary = isPrimary
            this.sortOrder = nextOrder
        }
        property.media.add(media)
        return PropertyMapper.toResponse(property)
    }

    @Transactional
    fun delete(id: UUID) { propertyDao.delete(findEntity(id)) }

    private fun findEntity(id: UUID): Property = propertyDao.findById(id) ?: throw NotFoundException("Bien immobilier introuvable: $id")
}
