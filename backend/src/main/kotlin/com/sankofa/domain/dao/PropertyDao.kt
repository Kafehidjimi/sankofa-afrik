package com.sankofa.domain.dao

import com.sankofa.domain.entity.Property
import com.sankofa.domain.enums.OperationType
import com.sankofa.domain.enums.PropertyStatus
import io.quarkus.hibernate.orm.panache.kotlin.PanacheRepositoryBase
import jakarta.enterprise.context.ApplicationScoped
import java.math.BigDecimal
import java.util.UUID

@ApplicationScoped
class PropertyDao : PanacheRepositoryBase<Property, UUID> {
    fun findPublished(): List<Property> = list("isPublished = true and status = ?1 order by createdAt desc", PropertyStatus.PUBLISHED)
    fun findFeatured(): List<Property> = list("isPublished = true and isFeatured = true and status = ?1 order by createdAt desc", PropertyStatus.PUBLISHED)
    fun countPublished(): Long = count("isPublished = true and status = ?1", PropertyStatus.PUBLISHED)
    fun countByOperationType(operationType: OperationType): Long = when (operationType) {
        OperationType.INVESTMENT -> count("(operationType = ?1 or eligibleInvestissement = true) and isPublished = true and status = ?2", operationType, PropertyStatus.PUBLISHED)
        OperationType.COOWNERSHIP -> count("(operationType = ?1 or eligibleCopropriete = true) and isPublished = true and status = ?2", operationType, PropertyStatus.PUBLISHED)
        else -> count("operationType = ?1 and isPublished = true and status = ?2", operationType, PropertyStatus.PUBLISHED)
    }

    fun searchPublished(keyword: String?, operationType: OperationType?, city: String?, minPrice: BigDecimal?, maxPrice: BigDecimal?): List<Property> {
        val query = StringBuilder("isPublished = true and status = ?1")
        val params = mutableListOf<Any>(PropertyStatus.PUBLISHED)
        keyword?.takeIf { it.isNotBlank() }?.let {
            query.append(" and (lower(title) like ?${params.size + 1} or lower(description) like ?${params.size + 1} or lower(city) like ?${params.size + 1} or lower(district) like ?${params.size + 1})")
            params.add("%${it.lowercase()}%")
        }
        operationType?.let {
            when (it) {
                OperationType.INVESTMENT -> query.append(" and (operationType = ?${params.size + 1} or eligibleInvestissement = true)")
                OperationType.COOWNERSHIP -> query.append(" and (operationType = ?${params.size + 1} or eligibleCopropriete = true)")
                else -> query.append(" and operationType = ?${params.size + 1}")
            }
            params.add(it)
        }
        city?.takeIf { it.isNotBlank() }?.let {
            query.append(" and lower(city) like ?${params.size + 1}")
            params.add("%${it.lowercase()}%")
        }
        minPrice?.let {
            query.append(" and price >= ?${params.size + 1}")
            params.add(it)
        }
        maxPrice?.let {
            query.append(" and price <= ?${params.size + 1}")
            params.add(it)
        }
        query.append(" order by createdAt desc")
        return list(query.toString(), *params.toTypedArray())
    }
}
