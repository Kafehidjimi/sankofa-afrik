package com.sankofa.domain.entity

import jakarta.persistence.*
import java.time.LocalDateTime
import java.util.UUID

@MappedSuperclass
abstract class BaseEntity {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    open var id: UUID? = null

    @Column(name = "created_at", nullable = false)
    open var createdAt: LocalDateTime = LocalDateTime.now()

    @Column(name = "updated_at")
    open var updatedAt: LocalDateTime? = null

    @PreUpdate
    fun preUpdate() { updatedAt = LocalDateTime.now() }
}
