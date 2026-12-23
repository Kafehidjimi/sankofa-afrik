package com.sankofa.application.service

import com.sankofa.domain.dao.UserDao
import jakarta.enterprise.context.ApplicationScoped
import jakarta.persistence.EntityManager
import jakarta.transaction.Transactional
import jakarta.ws.rs.BadRequestException
import jakarta.ws.rs.NotFoundException
import java.util.UUID

data class SupportTicketRequest(
    val subject: String = "",
    val message: String = "",
    val category: String = "OTHER",
    val priority: String = "MEDIUM"
)

data class SupportResponseRequest(val response: String = "", val status: String = "RESOLVED")

/** Demandes d'aide envoyées par les clients depuis leur espace, traitées par l'administration. */
@ApplicationScoped
class SupportService(private val em: EntityManager, private val userDao: UserDao) {

    private val priorities = setOf("LOW", "MEDIUM", "HIGH")
    private val statuses = setOf("OPEN", "IN_PROGRESS", "RESOLVED", "CLOSED")

    private val select = """
        select id, reference, user_email, user_name, subject, message, category, status, priority, response, created_at, updated_at
        from support_tickets
    """

    private fun toTicket(a: Array<Any?>) = mapOf(
        "id" to a[0], "reference" to a[1], "userEmail" to a[2], "userName" to a[3], "subject" to a[4], "message" to a[5],
        "category" to a[6], "status" to a[7], "priority" to a[8], "response" to a[9], "createdAt" to a[10], "updatedAt" to a[11]
    )

    @Suppress("UNCHECKED_CAST")
    fun all(): List<Map<String, Any?>> =
        (em.createNativeQuery("$select order by created_at desc").resultList as List<Array<Any?>>).map(::toTicket)

    @Suppress("UNCHECKED_CAST")
    fun mine(email: String): List<Map<String, Any?>> =
        (em.createNativeQuery("$select where user_email = :e order by created_at desc").setParameter("e", email)
            .resultList as List<Array<Any?>>).map(::toTicket)

    @Suppress("UNCHECKED_CAST")
    private fun one(id: UUID): Map<String, Any?> =
        (em.createNativeQuery("$select where id = :id").setParameter("id", id).resultList as List<Array<Any?>>)
            .firstOrNull()?.let(::toTicket) ?: throw NotFoundException("Ticket introuvable")

    @Transactional
    fun create(email: String, req: SupportTicketRequest): Map<String, Any?> {
        if (req.subject.isBlank() || req.message.isBlank()) throw BadRequestException("Le sujet et le message sont obligatoires")
        if (req.message.length > 5000) throw BadRequestException("Message trop long (5000 caractères maximum)")
        val user = userDao.findByEmail(email)
        val id = UUID.randomUUID()
        em.createNativeQuery("""
            insert into support_tickets(id, reference, user_id, user_email, user_name, subject, message, category, priority, status, created_at)
            values(:id, :ref, cast(:u as uuid), :e, :n, :s, :m, :c, :p, 'OPEN', now())
        """).setParameter("id", id).setParameter("ref", "TKT-${System.currentTimeMillis()}")
            .setParameter("u", user?.id?.toString()).setParameter("e", email)
            .setParameter("n", user?.let { "${it.firstName} ${it.lastName}" })
            .setParameter("s", req.subject.trim().take(255)).setParameter("m", req.message.trim())
            .setParameter("c", req.category.take(40)).setParameter("p", req.priority.takeIf { it in priorities } ?: "MEDIUM")
            .executeUpdate()
        return one(id)
    }

    @Transactional
    fun respond(id: UUID, adminEmail: String, req: SupportResponseRequest): Map<String, Any?> {
        if (req.response.isBlank()) throw BadRequestException("La réponse est vide")
        val status = req.status.takeIf { it in statuses } ?: "RESOLVED"
        val n = em.createNativeQuery("update support_tickets set response = :r, status = :s, responded_by = :a, updated_at = now() where id = :id")
            .setParameter("r", req.response.trim()).setParameter("s", status).setParameter("a", adminEmail).setParameter("id", id).executeUpdate()
        if (n == 0) throw NotFoundException("Ticket introuvable")
        return one(id)
    }

    @Transactional
    fun close(id: UUID): Map<String, Any?> {
        val n = em.createNativeQuery("update support_tickets set status = 'CLOSED', updated_at = now() where id = :id")
            .setParameter("id", id).executeUpdate()
        if (n == 0) throw NotFoundException("Ticket introuvable")
        return one(id)
    }
}
