package com.sankofa.application.service

import com.sankofa.application.dto.request.PromoterRequest
import com.sankofa.application.dto.response.PromoterResponse
import com.sankofa.domain.entity.Promoter
import jakarta.enterprise.context.ApplicationScoped
import jakarta.persistence.EntityManager
import jakarta.transaction.Transactional
import jakarta.ws.rs.NotFoundException
import java.time.LocalDateTime
import java.util.UUID

@ApplicationScoped
class PromoterService(
    private val entityManager: EntityManager
) {

    fun list(): List<PromoterResponse> {
        return entityManager
            .createQuery(
                "SELECT p FROM Promoter p ORDER BY p.createdAt DESC",
                Promoter::class.java
            )
            .resultList
            .map { toResponse(it) }
    }

    fun get(id: UUID): PromoterResponse {
        val promoter = findEntity(id)
        return toResponse(promoter)
    }

    @Transactional
    fun create(request: PromoterRequest): PromoterResponse {
        val promoter = Promoter().apply {
            this.id = UUID.randomUUID()
            this.name = request.name
            this.phone = request.phone
            this.email = request.email
            this.address = request.address
            this.status = "ACTIVE"
            this.createdAt = LocalDateTime.now()
            this.updatedAt = null
        }

        entityManager.persist(promoter)

        return toResponse(promoter)
    }

    @Transactional
    fun update(id: UUID, request: PromoterRequest): PromoterResponse {
        val promoter = findEntity(id)

        promoter.name = request.name
        promoter.phone = request.phone
        promoter.email = request.email
        promoter.address = request.address
        promoter.updatedAt = LocalDateTime.now()

        return toResponse(promoter)
    }

    @Transactional
    fun archive(id: UUID): PromoterResponse {
        val promoter = findEntity(id)

        promoter.status = "ARCHIVED"
        promoter.updatedAt = LocalDateTime.now()

        return toResponse(promoter)
    }

    @Transactional
    fun activate(id: UUID): PromoterResponse {
        val promoter = findEntity(id)

        promoter.status = "ACTIVE"
        promoter.updatedAt = LocalDateTime.now()

        return toResponse(promoter)
    }

    private fun findEntity(id: UUID): Promoter {
        return entityManager.find(Promoter::class.java, id)
            ?: throw NotFoundException("Promoteur introuvable")
    }

    private fun toResponse(promoter: Promoter): PromoterResponse {
        return PromoterResponse(
            id = promoter.id,
            name = promoter.name,
            phone = promoter.phone,
            email = promoter.email,
            address = promoter.address,
            status = promoter.status
        )
    }
}
