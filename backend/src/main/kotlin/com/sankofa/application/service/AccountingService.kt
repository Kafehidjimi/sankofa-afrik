package com.sankofa.application.service

import jakarta.enterprise.context.ApplicationScoped
import jakarta.persistence.EntityManager
import jakarta.transaction.Transactional
import jakarta.ws.rs.NotFoundException
import java.math.BigDecimal
import java.time.LocalDateTime
import java.util.UUID

data class AccountingAccountRequest(
    val reference: String? = null,
    val name: String,
    val accountType: String,
    val module: String? = null,
    val openingBalance: BigDecimal? = BigDecimal.ZERO,
    val currentBalance: BigDecimal? = BigDecimal.ZERO,
    val status: String? = "ACTIVE"
)

data class AccountingEntryRequest(
    val reference: String? = null,
    val entryType: String,
    val module: String,
    val sourceReference: String? = null,
    val label: String,
    val clientName: String? = null,
    val beneficiaryName: String? = null,
    val debitAccountId: UUID? = null,
    val creditAccountId: UUID? = null,
    val amount: BigDecimal,
    val paymentMethod: String? = null,
    val status: String? = "PENDING"
)

data class AccountingValidationRequest(
    val reference: String,
    val validatedBy: String = "Admin Sankofa"
)

@ApplicationScoped
class AccountingService(private val em: EntityManager) {

    fun dashboard(): Map<String, Any?> {
        val totals = em.createNativeQuery("""
            select
                coalesce(sum(case when entry_type='INCOME' then amount else 0 end),0) as total_income,
                coalesce(sum(case when status='PENDING' then amount else 0 end),0) as total_pending,
                coalesce(sum(case when status='VALIDATED' then amount else 0 end),0) as total_validated,
                coalesce(sum(case when status='REJECTED' then amount else 0 end),0) as total_rejected,
                coalesce(sum(case when entry_type='OUTCOME' and status in ('PENDING','VALIDATED') then amount else 0 end),0) as total_to_pay,
                coalesce((select sum(current_balance) from accounting_accounts where account_type in ('ESCROW','PROJECT','COPROPRIETE','TONTINE')),0) as total_sequestered,
                coalesce((select sum(current_balance) from accounting_accounts where account_type='OPERATING'),0) as total_sankofa
            from accounting_entries where archived_at is null
        """).singleResult as Array<*>

        val byModule = em.createNativeQuery("""
            select module, coalesce(sum(amount),0) from accounting_entries
            where archived_at is null and status='VALIDATED'
            group by module order by 2 desc
        """).resultList.map { r ->
            val a = r as Array<*>
            mapOf("module" to a[0], "amount" to a[1])
        }

        return mapOf(
            "totalIncome" to totals[0],
            "totalPending" to totals[1],
            "totalValidated" to totals[2],
            "totalRejected" to totals[3],
            "totalToPay" to totals[4],
            "totalSequestered" to totals[5],
            "totalSankofa" to totals[6],
            "byModule" to byModule,
            "accounts" to accounts(),
            "recentIncome" to entries("INCOME").take(6),
            "recentOutcome" to entries("OUTCOME").take(6),
            "journal" to entries(null).take(8)
        )
    }

    fun accounts(): List<Map<String, Any?>> = em.createNativeQuery("""
        select id, reference, name, account_type, module, opening_balance, current_balance, status, created_at
        from accounting_accounts order by created_at desc
    """).resultList.map { toAccount(it as Array<*>) }

    fun entries(type: String?): List<Map<String, Any?>> {
        val sql = if (type.isNullOrBlank()) {
            """
            select e.id, e.reference, e.entry_type, e.module, e.source_reference, e.label, e.client_name, e.beneficiary_name,
                   da.name as debit_account, ca.name as credit_account, e.amount, e.payment_method, e.status, e.validated_by, e.validated_at, e.created_at
            from accounting_entries e
            left join accounting_accounts da on da.id=e.debit_account_id
            left join accounting_accounts ca on ca.id=e.credit_account_id
            where e.archived_at is null order by e.created_at desc
            """
        } else {
            """
            select e.id, e.reference, e.entry_type, e.module, e.source_reference, e.label, e.client_name, e.beneficiary_name,
                   da.name as debit_account, ca.name as credit_account, e.amount, e.payment_method, e.status, e.validated_by, e.validated_at, e.created_at
            from accounting_entries e
            left join accounting_accounts da on da.id=e.debit_account_id
            left join accounting_accounts ca on ca.id=e.credit_account_id
            where e.archived_at is null and e.entry_type=:type order by e.created_at desc
            """
        }
        val q = em.createNativeQuery(sql)
        if (!type.isNullOrBlank()) q.setParameter("type", type)
        return q.resultList.map { toEntry(it as Array<*>) }
    }

    @Transactional
    fun createAccount(req: AccountingAccountRequest): Map<String, Any?> {
        val id = UUID.randomUUID()
        val ref = req.reference?.takeIf { it.isNotBlank() } ?: "ACC-${System.currentTimeMillis()}"
        em.createNativeQuery("""
            insert into accounting_accounts(id, reference, name, account_type, module, opening_balance, current_balance, status, created_at)
            values(:id,:ref,:name,:type,:module,:opening,:current,:status,now())
        """).setParameter("id", id).setParameter("ref", ref).setParameter("name", req.name).setParameter("type", req.accountType)
            .setParameter("module", req.module).setParameter("opening", req.openingBalance ?: BigDecimal.ZERO)
            .setParameter("current", req.currentBalance ?: req.openingBalance ?: BigDecimal.ZERO).setParameter("status", req.status ?: "ACTIVE").executeUpdate()
        return mapOf("id" to id, "reference" to ref, "status" to "CREATED")
    }

    @Transactional
    fun updateAccount(id: UUID, req: AccountingAccountRequest): Map<String, Any?> {
        em.createNativeQuery("""
            update accounting_accounts set name=:name, account_type=:type, module=:module, opening_balance=:opening,
                current_balance=:current, status=:status, updated_at=now() where id=:id
        """).setParameter("id", id).setParameter("name", req.name).setParameter("type", req.accountType)
            .setParameter("module", req.module).setParameter("opening", req.openingBalance ?: BigDecimal.ZERO)
            .setParameter("current", req.currentBalance ?: BigDecimal.ZERO).setParameter("status", req.status ?: "ACTIVE").executeUpdate()
        return mapOf("id" to id, "status" to "UPDATED")
    }

    @Transactional
    fun archiveAccount(id: UUID): Map<String, Any?> {
        em.createNativeQuery("update accounting_accounts set status='ARCHIVED', updated_at=now() where id=:id").setParameter("id", id).executeUpdate()
        return mapOf("id" to id, "status" to "ARCHIVED")
    }

    @Transactional
    fun createEntry(req: AccountingEntryRequest): Map<String, Any?> {
        val id = UUID.randomUUID()
        val ref = req.reference?.takeIf { it.isNotBlank() } ?: "ACC-ENTRY-${System.currentTimeMillis()}"
        em.createNativeQuery("""
            insert into accounting_entries(id, reference, entry_type, module, source_reference, label, client_name, beneficiary_name,
                debit_account_id, credit_account_id, amount, payment_method, status, created_at)
            values(:id,:ref,:entryType,:module,:sourceReference,:label,:clientName,:beneficiaryName,:debit,:credit,:amount,:method,:status,now())
        """).setParameter("id", id).setParameter("ref", ref).setParameter("entryType", req.entryType).setParameter("module", req.module)
            .setParameter("sourceReference", req.sourceReference).setParameter("label", req.label).setParameter("clientName", req.clientName)
            .setParameter("beneficiaryName", req.beneficiaryName).setParameter("debit", req.debitAccountId).setParameter("credit", req.creditAccountId)
            .setParameter("amount", req.amount).setParameter("method", req.paymentMethod).setParameter("status", req.status ?: "PENDING").executeUpdate()
        return mapOf("id" to id, "reference" to ref, "status" to "CREATED")
    }

    @Transactional
    fun updateEntry(id: UUID, req: AccountingEntryRequest): Map<String, Any?> {
        em.createNativeQuery("""
            update accounting_entries set entry_type=:entryType, module=:module, source_reference=:sourceReference, label=:label,
                client_name=:clientName, beneficiary_name=:beneficiaryName, debit_account_id=:debit, credit_account_id=:credit,
                amount=:amount, payment_method=:method, status=:status, updated_at=now() where id=:id
        """).setParameter("id", id).setParameter("entryType", req.entryType).setParameter("module", req.module)
            .setParameter("sourceReference", req.sourceReference).setParameter("label", req.label).setParameter("clientName", req.clientName)
            .setParameter("beneficiaryName", req.beneficiaryName).setParameter("debit", req.debitAccountId).setParameter("credit", req.creditAccountId)
            .setParameter("amount", req.amount).setParameter("method", req.paymentMethod).setParameter("status", req.status ?: "PENDING").executeUpdate()
        return mapOf("id" to id, "status" to "UPDATED")
    }

    @Transactional
    fun validateEntry(req: AccountingValidationRequest): Map<String, Any?> {
        val updated = em.createNativeQuery("""
            update accounting_entries set status='VALIDATED', validated_by=:by, validated_at=now(), updated_at=now()
            where reference=:ref
        """).setParameter("by", req.validatedBy).setParameter("ref", req.reference).executeUpdate()
        if (updated == 0) throw NotFoundException("Ecriture comptable introuvable")
        return mapOf("reference" to req.reference, "status" to "VALIDATED")
    }

    @Transactional
    fun rejectEntry(req: AccountingValidationRequest): Map<String, Any?> {
        val updated = em.createNativeQuery("""
            update accounting_entries set status='REJECTED', validated_by=:by, validated_at=now(), updated_at=now()
            where reference=:ref
        """).setParameter("by", req.validatedBy).setParameter("ref", req.reference).executeUpdate()
        if (updated == 0) throw NotFoundException("Ecriture comptable introuvable")
        return mapOf("reference" to req.reference, "status" to "REJECTED")
    }

    @Transactional
    fun archiveEntry(id: UUID): Map<String, Any?> {
        em.createNativeQuery("update accounting_entries set archived_at=now(), updated_at=now() where id=:id").setParameter("id", id).executeUpdate()
        return mapOf("id" to id, "status" to "ARCHIVED")
    }

    private fun toAccount(a: Array<*>): Map<String, Any?> = mapOf(
        "id" to a[0], "reference" to a[1], "name" to a[2], "accountType" to a[3], "module" to a[4],
        "openingBalance" to a[5], "currentBalance" to a[6], "status" to a[7], "createdAt" to a[8]
    )

    private fun toEntry(a: Array<*>): Map<String, Any?> = mapOf(
        "id" to a[0], "reference" to a[1], "entryType" to a[2], "module" to a[3], "sourceReference" to a[4],
        "label" to a[5], "clientName" to a[6], "beneficiaryName" to a[7], "debitAccount" to a[8], "creditAccount" to a[9],
        "amount" to a[10], "paymentMethod" to a[11], "status" to a[12], "validatedBy" to a[13], "validatedAt" to a[14], "createdAt" to a[15]
    )
}
