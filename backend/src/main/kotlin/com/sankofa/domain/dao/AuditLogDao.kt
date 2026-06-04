package com.sankofa.domain.dao

import com.sankofa.domain.entity.AuditLog
import io.quarkus.hibernate.orm.panache.kotlin.PanacheRepositoryBase
import jakarta.enterprise.context.ApplicationScoped
import java.util.UUID

@ApplicationScoped
class AuditLogDao : PanacheRepositoryBase<AuditLog, UUID> {
    fun findByEntity(entityType: String, entityId: UUID): List<AuditLog> =
        list("entityType = ?1 and entityId = ?2 order by createdAt desc", entityType, entityId)

    fun latest(): List<AuditLog> = list("order by createdAt desc")
}
