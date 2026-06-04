package com.sankofa.application.service

import com.sankofa.application.dto.response.AuditLogResponse
import com.sankofa.domain.dao.AuditLogDao
import com.sankofa.domain.entity.AuditLog
import jakarta.enterprise.context.ApplicationScoped
import jakarta.transaction.Transactional
import java.util.UUID

@ApplicationScoped
class AuditService(private val auditLogDao: AuditLogDao) {
    @Transactional
    fun log(actorType: String, actorId: UUID?, action: String, entityType: String, entityId: UUID?, details: String? = null, status: String = "SUCCESS") {
        val log = AuditLog().apply {
            this.actorType = actorType
            this.actorId = actorId
            this.action = action
            this.entityType = entityType
            this.entityId = entityId
            this.details = details
            this.status = status
        }
        auditLogDao.persist(log)
    }

    fun latest(): List<AuditLogResponse> = auditLogDao.latest().map { it.toResponse() }

    fun byEntity(entityType: String, entityId: UUID): List<AuditLogResponse> =
        auditLogDao.findByEntity(entityType, entityId).map { it.toResponse() }

    private fun AuditLog.toResponse() = AuditLogResponse(
        id = id!!,
        actorType = actorType,
        actorId = actorId,
        action = action,
        entityType = entityType,
        entityId = entityId,
        status = status,
        details = details,
        createdAt = createdAt
    )
}
