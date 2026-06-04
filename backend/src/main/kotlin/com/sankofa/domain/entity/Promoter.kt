package com.sankofa.domain.entity

import io.quarkus.hibernate.orm.panache.kotlin.PanacheEntityBase
import jakarta.persistence.Column
import jakarta.persistence.Entity
import jakarta.persistence.Id
import jakarta.persistence.Table
import java.time.LocalDateTime
import java.util.UUID

@Entity
@Table(name = "promoters")
class Promoter : PanacheEntityBase {

    @Id
    var id: UUID = UUID.randomUUID()

    @Column(nullable = false)
    var name: String = ""

    var phone: String? = null

    var email: String? = null

    var address: String? = null

    @Column(nullable = false)
    var status: String = "ACTIVE"

    @Column(name = "created_at", nullable = false)
    var createdAt: LocalDateTime = LocalDateTime.now()

    @Column(name = "updated_at")
    var updatedAt: LocalDateTime? = null
}
