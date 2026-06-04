package com.sankofa.domain.entity

import com.sankofa.domain.enums.*
import jakarta.persistence.*
import java.math.BigDecimal

@Entity
@Table(name = "properties")
class Property : BaseEntity() {
    @Column(nullable = false, length = 180)
    lateinit var title: String

    @Column(columnDefinition = "TEXT")
    var description: String? = null

    @Enumerated(EnumType.STRING)
    @Column(name = "property_type", nullable = false, length = 40)
    lateinit var propertyType: PropertyType

    @Enumerated(EnumType.STRING)
    @Column(name = "operation_type", nullable = false, length = 40)
    lateinit var operationType: OperationType

    @Column(nullable = false, precision = 19, scale = 2)
    lateinit var price: BigDecimal

    @Column(precision = 12, scale = 2)
    var surface: BigDecimal? = null

    @Column(length = 100)
    var city: String? = null

    @Column(length = 100)
    var district: String? = null

    @Column(length = 255)
    var address: String? = null

    @Column(precision = 10, scale = 7)
    var latitude: BigDecimal? = null

    @Column(precision = 10, scale = 7)
    var longitude: BigDecimal? = null

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    var status: PropertyStatus = PropertyStatus.DRAFT

    @Enumerated(EnumType.STRING)
    @Column(name = "legal_status", nullable = false, length = 30)
    var legalStatus: LegalStatus = LegalStatus.UNKNOWN

    @Column(name = "is_published", nullable = false)
    var isPublished: Boolean = false

    @Column(name = "is_featured", nullable = false)
    var isFeatured: Boolean = false

    @Column(name = "main_image_url")
    var mainImageUrl: String? = null

    @Column(name = "video_url")
    var videoUrl: String? = null

    @Column(name = "details_json", columnDefinition = "TEXT")
    var detailsJson: String? = null

    @Enumerated(EnumType.STRING)
    @Column(name = "condition", nullable = false, length = 40)
    var condition: PropertyCondition = PropertyCondition.NEW

    @Column(name = "eligible_copropriete", nullable = false)
    var eligibleCopropriete: Boolean = false

    @Column(name = "eligible_investissement", nullable = false)
    var eligibleInvestissement: Boolean = false

    @Column(name = "bedrooms")
    var bedrooms: Int? = null

    @Column(name = "bathrooms")
    var bathrooms: Int? = null

    @Column(name = "parking_spaces")
    var parkingSpaces: Int? = null

    @Column(name = "expected_roi", precision = 5, scale = 2)
    var expectedRoi: BigDecimal? = null

    @Column(name = "dossier_fees", nullable = false, precision = 19, scale = 2)
    var dossierFees: BigDecimal = BigDecimal("100000")

    @Column(name = "notary_fees", nullable = false, precision = 19, scale = 2)
    var notaryFees: BigDecimal = BigDecimal.ZERO

    @Column(name = "advance_rate", nullable = false, precision = 5, scale = 2)
    var advanceRate: BigDecimal = BigDecimal("10.00")

    @Column(name = "total_shares")
    var totalShares: Int? = null

    @Column(name = "available_shares")
    var availableShares: Int? = null

    @Column(name = "share_price", precision = 19, scale = 2)
    var sharePrice: BigDecimal? = null

    @Column(name = "funding_target", precision = 19, scale = 2)
    var fundingTarget: BigDecimal? = null

    @Column(name = "funding_collected", precision = 19, scale = 2)
    var fundingCollected: BigDecimal? = null

    @Column(name = "monthly_contribution", precision = 19, scale = 2)
    var monthlyContribution: BigDecimal? = null

    @Column(name = "max_members")
    var maxMembers: Int? = null

    @Column(name = "members_count")
    var membersCount: Int? = null

    @OneToMany(mappedBy = "property", cascade = [CascadeType.ALL], orphanRemoval = true)
    var images: MutableList<PropertyImage> = mutableListOf()

    @OneToMany(mappedBy = "property", cascade = [CascadeType.ALL], orphanRemoval = true)
    var media: MutableList<PropertyMedia> = mutableListOf()
}

@Entity
@Table(name = "property_images")
class PropertyImage : BaseEntity() {
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "property_id", nullable = false)
    lateinit var property: Property

    @Column(nullable = false)
    lateinit var url: String

    @Column(name = "is_main", nullable = false)
    var isMain: Boolean = false

    @Column(name = "sort_order", nullable = false)
    var sortOrder: Int = 0
}


@Entity
@Table(name = "property_media")
class PropertyMedia : BaseEntity() {
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "property_id", nullable = false)
    lateinit var property: Property

    @Enumerated(EnumType.STRING)
    @Column(name = "media_type", nullable = false, length = 30)
    lateinit var mediaType: PropertyMediaType

    @Column(name = "file_name", nullable = false)
    lateinit var fileName: String

    @Column(name = "file_url", nullable = false)
    lateinit var fileUrl: String

    @Column(name = "file_mime", length = 120)
    var fileMime: String? = null

    @Column(name = "file_size")
    var fileSize: Long? = null

    @Column(length = 80)
    var category: String? = null

    @Column(name = "is_primary", nullable = false)
    var isPrimary: Boolean = false

    @Column(name = "sort_order", nullable = false)
    var sortOrder: Int = 0
}
