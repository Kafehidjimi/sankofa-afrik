package com.sankofa.domain.dao

import com.sankofa.domain.entity.PropertyPurchase
import com.sankofa.domain.entity.PropertyReservation
import io.quarkus.hibernate.orm.panache.kotlin.PanacheRepositoryBase
import jakarta.enterprise.context.ApplicationScoped
import java.util.UUID

@ApplicationScoped
class PropertyReservationDao : PanacheRepositoryBase<PropertyReservation, UUID> {
    fun findByUser(userId: UUID): List<PropertyReservation> = list("user.id", userId)
}

@ApplicationScoped
class PropertyPurchaseDao : PanacheRepositoryBase<PropertyPurchase, UUID> {
    fun findByBuyer(userId: UUID): List<PropertyPurchase> = list("buyer.id", userId)
}
