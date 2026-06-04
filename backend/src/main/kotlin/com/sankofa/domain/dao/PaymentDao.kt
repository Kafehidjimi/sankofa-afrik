package com.sankofa.domain.dao

import com.sankofa.domain.entity.Payment
import io.quarkus.hibernate.orm.panache.kotlin.PanacheRepositoryBase
import jakarta.enterprise.context.ApplicationScoped
import java.util.UUID

@ApplicationScoped
class PaymentDao : PanacheRepositoryBase<Payment, UUID> {

    fun findByReference(reference: String): Payment? =
        find("reference", reference).firstResult()

    fun findByUser(userId: UUID): List<Payment> =
        list("user.id = ?1 order by createdAt desc", userId)

    fun findAllForAdmin(): List<Payment> =
        list("order by createdAt desc")
}

