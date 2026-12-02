package com.sankofa.application.service

import com.sankofa.domain.dao.UserDao
import jakarta.enterprise.context.ApplicationScoped
import jakarta.persistence.EntityManager
import jakarta.transaction.Transactional
import jakarta.ws.rs.BadRequestException
import jakarta.ws.rs.ForbiddenException
import jakarta.ws.rs.NotFoundException
import java.math.BigDecimal
import java.util.UUID

data class EpargneGroupRequest(
    val groupName: String = "",
    val propertyId: String? = null,
    val propertyTitle: String? = null,
    val targetAmount: BigDecimal = BigDecimal.ZERO,
    val monthlyContribution: BigDecimal = BigDecimal.ZERO,
    val maxMembers: Int = 10,
    val status: String = "ACTIVE"
)

data class EpargneMemberRequest(val email: String = "", val name: String? = null)

data class EpargnePaymentRequest(
    val planId: String = "",
    val amount: BigDecimal = BigDecimal.ZERO,
    val paymentMethod: String = "WAVE",
    val proofUrl: String? = null
)

/**
 * Épargne Pierre : des groupes de clients épargnent chaque mois pour accéder à un bien.
 * Les versements sont déclarés par le client puis validés (ou rejetés) par l'administration.
 */
@ApplicationScoped
class EpargnePierreService(private val em: EntityManager, private val userDao: UserDao) {

    private val groupStatuses = setOf("DRAFT", "ACTIVE", "PAUSED", "COMPLETED", "CANCELLED")
    private val methods = setOf("WAVE", "ORANGE_MONEY", "MTN_MONEY", "MOOV_MONEY", "BANK_TRANSFER", "CASH")

    // ---------- Groupes (admin) ----------
    private val groupSelect = """
        select g.id, g.reference, g.name, g.property_id, coalesce(g.property_title, p.title), g.target_amount,
               coalesce((select sum(ep.amount) from epargne_payments ep where ep.group_id = g.id and ep.status = 'VALIDATED'), 0),
               g.monthly_contribution,
               (select count(*) from epargne_members m where m.group_id = g.id and m.status = 'ACTIVE'),
               g.max_members, g.status, g.created_at, p.city
        from epargne_groups g left join properties p on p.id = g.property_id
    """

    private fun toGroup(a: Array<Any?>) = mapOf(
        "id" to a[0], "reference" to a[1], "groupName" to a[2], "propertyId" to a[3], "propertyTitle" to a[4],
        "targetAmount" to a[5], "savedAmount" to a[6], "monthlyContribution" to a[7],
        "membersCount" to (a[8] as Number).toInt(), "maxMembers" to a[9], "status" to a[10], "createdAt" to a[11], "propertyCity" to a[12]
    )

    @Suppress("UNCHECKED_CAST")
    fun groups(): List<Map<String, Any?>> =
        (em.createNativeQuery("$groupSelect order by g.created_at desc").resultList as List<Array<Any?>>).map(::toGroup)

    @Suppress("UNCHECKED_CAST")
    fun openGroups(): List<Map<String, Any?>> =
        (em.createNativeQuery("$groupSelect where g.status = 'ACTIVE' order by g.created_at desc").resultList as List<Array<Any?>>)
            .map(::toGroup).filter { (it["membersCount"] as Int) < (it["maxMembers"] as Number).toInt() }

    @Suppress("UNCHECKED_CAST")
    fun group(id: UUID): Map<String, Any?> =
        (em.createNativeQuery("$groupSelect where g.id = :id").setParameter("id", id).resultList as List<Array<Any?>>)
            .firstOrNull()?.let(::toGroup) ?: throw NotFoundException("Groupe introuvable")

    private fun validate(req: EpargneGroupRequest) {
        if (req.groupName.isBlank()) throw BadRequestException("Le nom du groupe est obligatoire")
        if (req.maxMembers < 1) throw BadRequestException("Le nombre de membres doit être au moins 1")
        if (req.status !in groupStatuses) throw BadRequestException("Statut inconnu : ${req.status}")
    }

    private fun propertyId(req: EpargneGroupRequest): UUID? =
        req.propertyId?.takeIf { it.isNotBlank() }?.let { runCatching { UUID.fromString(it) }.getOrNull() }

    @Transactional
    fun createGroup(req: EpargneGroupRequest): Map<String, Any?> {
        validate(req)
        val id = UUID.randomUUID()
        em.createNativeQuery("""
            insert into epargne_groups(id, reference, name, property_id, property_title, target_amount, monthly_contribution, max_members, status, created_at)
            values(:id, :ref, :name, cast(:propertyId as uuid), :propertyTitle, :target, :monthly, :max, :status, now())
        """).setParameter("id", id).setParameter("ref", "EP-${System.currentTimeMillis()}")
            .setParameter("name", req.groupName.trim()).setParameter("propertyId", propertyId(req)?.toString())
            .setParameter("propertyTitle", req.propertyTitle?.takeIf { it.isNotBlank() })
            .setParameter("target", req.targetAmount).setParameter("monthly", req.monthlyContribution)
            .setParameter("max", req.maxMembers).setParameter("status", req.status).executeUpdate()
        return group(id)
    }

    @Transactional
    fun updateGroup(id: UUID, req: EpargneGroupRequest): Map<String, Any?> {
        validate(req)
        val n = em.createNativeQuery("""
            update epargne_groups set name = :name, property_id = cast(:propertyId as uuid), property_title = :propertyTitle,
                target_amount = :target, monthly_contribution = :monthly, max_members = :max, status = :status, updated_at = now()
            where id = :id
        """).setParameter("id", id).setParameter("name", req.groupName.trim()).setParameter("propertyId", propertyId(req)?.toString())
            .setParameter("propertyTitle", req.propertyTitle?.takeIf { it.isNotBlank() })
            .setParameter("target", req.targetAmount).setParameter("monthly", req.monthlyContribution)
            .setParameter("max", req.maxMembers).setParameter("status", req.status).executeUpdate()
        if (n == 0) throw NotFoundException("Groupe introuvable")
        return group(id)
    }

    // ---------- Membres ----------
    @Suppress("UNCHECKED_CAST")
    fun members(groupId: UUID): List<Map<String, Any?>> =
        (em.createNativeQuery("""
            select id, member_name, member_email, rank, status, joined_at from epargne_members
            where group_id = :g order by rank
        """).setParameter("g", groupId).resultList as List<Array<Any?>>).map {
            mapOf("id" to it[0], "memberName" to it[1], "memberEmail" to it[2], "rank" to it[3], "status" to it[4], "joinedAt" to it[5])
        }

    @Transactional
    fun addMember(groupId: UUID, email: String, name: String?): Map<String, Any?> {
        val g = group(groupId)
        if (g["status"] != "ACTIVE") throw BadRequestException("Ce groupe n'accepte pas de nouveaux membres")
        if ((g["membersCount"] as Int) >= (g["maxMembers"] as Number).toInt()) throw BadRequestException("Ce groupe est complet")
        val normalized = email.trim().lowercase()
        if (normalized.isBlank()) throw BadRequestException("Email obligatoire")
        val exists = (em.createNativeQuery("select count(*) from epargne_members where group_id = :g and member_email = :e")
            .setParameter("g", groupId).setParameter("e", normalized).singleResult as Number).toInt() > 0
        if (exists) throw BadRequestException("Cette personne est déjà membre du groupe")
        val user = userDao.findByEmail(normalized)
        val memberName = name?.takeIf { it.isNotBlank() } ?: user?.let { "${it.firstName} ${it.lastName}" } ?: normalized
        val rank = (em.createNativeQuery("select coalesce(max(rank), 0) + 1 from epargne_members where group_id = :g")
            .setParameter("g", groupId).singleResult as Number).toInt()
        val id = UUID.randomUUID()
        em.createNativeQuery("""
            insert into epargne_members(id, group_id, user_id, member_name, member_email, rank, status, joined_at)
            values(:id, :g, cast(:u as uuid), :n, :e, :r, 'ACTIVE', now())
        """).setParameter("id", id).setParameter("g", groupId).setParameter("u", user?.id?.toString())
            .setParameter("n", memberName).setParameter("e", normalized).setParameter("r", rank).executeUpdate()
        return members(groupId).first { it["id"] == id }
    }

    // ---------- Espace client ----------
    @Suppress("UNCHECKED_CAST")
    fun myPlans(email: String): List<Map<String, Any?>> =
        (em.createNativeQuery("""
            select m.id, m.rank, m.group_id,
                   coalesce((select sum(ep.amount) from epargne_payments ep where ep.member_id = m.id and ep.status = 'VALIDATED'), 0)
            from epargne_members m where m.member_email = :e and m.status = 'ACTIVE' order by m.joined_at desc
        """).setParameter("e", email.trim().lowercase()).resultList as List<Array<Any?>>).map {
            val g = group(it[2] as UUID)
            val maxMembers = (g["maxMembers"] as Number).toInt().coerceAtLeast(1)
            val groupTarget = g["targetAmount"] as BigDecimal
            mapOf(
                // L'identifiant du plan est celui du groupe : c'est lui qu'on envoie pour déclarer un versement
                "id" to g["id"], "reference" to g["reference"], "groupName" to g["groupName"],
                "propertyTitle" to (g["propertyTitle"] ?: g["groupName"]), "propertyCity" to g["propertyCity"],
                "targetAmount" to groupTarget.divide(BigDecimal(maxMembers), 0, java.math.RoundingMode.HALF_UP),
                "savedAmount" to it[3], "monthlyContribution" to g["monthlyContribution"],
                "membersCount" to g["membersCount"], "maxMembers" to g["maxMembers"], "myRank" to it[1], "status" to g["status"]
            )
        }

    // ---------- Versements ----------
    private val paymentSelect = """
        select ep.id, ep.reference, g.name, m.member_name, m.member_email, ep.amount, ep.payment_method, ep.proof_url, ep.status, ep.created_at
        from epargne_payments ep join epargne_groups g on g.id = ep.group_id join epargne_members m on m.id = ep.member_id
    """

    private fun toPayment(a: Array<Any?>) = mapOf(
        "id" to a[0], "reference" to a[1], "groupName" to a[2], "memberName" to a[3], "memberEmail" to a[4],
        "amount" to a[5], "paymentMethod" to a[6], "proofUrl" to a[7], "status" to a[8], "createdAt" to a[9]
    )

    @Suppress("UNCHECKED_CAST")
    fun allPayments(): List<Map<String, Any?>> =
        (em.createNativeQuery("$paymentSelect order by ep.created_at desc").resultList as List<Array<Any?>>).map(::toPayment)

    @Suppress("UNCHECKED_CAST")
    fun myPayments(email: String): List<Map<String, Any?>> =
        (em.createNativeQuery("$paymentSelect where m.member_email = :e order by ep.created_at desc")
            .setParameter("e", email.trim().lowercase()).resultList as List<Array<Any?>>).map(::toPayment)

    @Transactional
    fun declarePayment(email: String, req: EpargnePaymentRequest): Map<String, Any?> {
        val groupId = runCatching { UUID.fromString(req.planId) }.getOrNull() ?: throw BadRequestException("Plan inconnu")
        if (req.amount <= BigDecimal.ZERO) throw BadRequestException("Le montant doit être supérieur à 0")
        if (req.paymentMethod !in methods) throw BadRequestException("Moyen de paiement inconnu")
        val memberId = em.createNativeQuery("select id from epargne_members where group_id = :g and member_email = :e and status = 'ACTIVE'")
            .setParameter("g", groupId).setParameter("e", email.trim().lowercase()).resultList.firstOrNull() as UUID?
            ?: throw ForbiddenException("Vous n'êtes pas membre de ce groupe")
        val id = UUID.randomUUID()
        em.createNativeQuery("""
            insert into epargne_payments(id, reference, group_id, member_id, amount, payment_method, proof_url, status, created_at)
            values(:id, :ref, :g, :m, :amount, :method, :proof, 'PENDING', now())
        """).setParameter("id", id).setParameter("ref", "PAY-EP-${System.currentTimeMillis()}").setParameter("g", groupId)
            .setParameter("m", memberId).setParameter("amount", req.amount).setParameter("method", req.paymentMethod)
            .setParameter("proof", req.proofUrl?.takeIf { it.isNotBlank() }).executeUpdate()
        return myPayments(email).first { it["id"] == id }
    }

    @Transactional
    fun review(paymentId: UUID, status: String, reviewer: String): Map<String, Any?> {
        val n = em.createNativeQuery("""
            update epargne_payments set status = :s, reviewed_at = now(), reviewed_by = :r where id = :id and status = 'PENDING'
        """).setParameter("s", status).setParameter("r", reviewer).setParameter("id", paymentId).executeUpdate()
        if (n == 0) throw BadRequestException("Versement introuvable ou déjà traité")
        return mapOf("id" to paymentId, "status" to status)
    }
}
