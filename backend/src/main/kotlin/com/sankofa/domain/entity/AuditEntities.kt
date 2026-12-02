package com.sankofa.domain.entity

import jakarta.persistence.*
import java.util.UUID

@Entity
@Table(name = "audit_logs")
class AuditLog : BaseEntity() {
    @Column(name = "actor_type", nullable = false, length = 40)
    lateinit var actorType: String

    @Column(name = "actor_id")
    var actorId: UUID? = null

    @Column(nullable = false, length = 120)
    lateinit var action: String

    @Column(name = "entity_type", nullable = false, length = 80)
    lateinit var entityType: String

    @Column(name = "entity_id")
    var entityId: UUID? = null

    @Column(nullable = false, length = 80)
    var status: String = "SUCCESS"

    @Column(columnDefinition = "TEXT")
    var details: String? = null
}
