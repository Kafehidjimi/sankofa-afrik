package com.sankofa.domain.dao

import com.sankofa.domain.entity.EscrowAccount
import com.sankofa.domain.entity.EscrowTransaction
import com.sankofa.domain.entity.PaymentInstallment
import com.sankofa.domain.entity.PaymentSchedule
import io.quarkus.hibernate.orm.panache.kotlin.PanacheRepositoryBase
import jakarta.enterprise.context.ApplicationScoped
import java.util.UUID

@ApplicationScoped
class EscrowAccountDao : PanacheRepositoryBase<EscrowAccount, UUID> {
    fun findByUser(userId: UUID): List<EscrowAccount> = list("user.id", userId)
    fun findByPurchase(purchaseId: UUID): EscrowAccount? = find("purchase.id", purchaseId).firstResult()
}

@ApplicationScoped
class EscrowTransactionDao : PanacheRepositoryBase<EscrowTransaction, UUID> {
    fun findByEscrow(escrowId: UUID): List<EscrowTransaction> = list("escrowAccount.id", escrowId)
}

@ApplicationScoped
class PaymentScheduleDao : PanacheRepositoryBase<PaymentSchedule, UUID> {
    fun findByPurchase(purchaseId: UUID): PaymentSchedule? = find("purchase.id", purchaseId).firstResult()
}

@ApplicationScoped
class PaymentInstallmentDao : PanacheRepositoryBase<PaymentInstallment, UUID> {
    fun findBySchedule(scheduleId: UUID): List<PaymentInstallment> = list("schedule.id", scheduleId)
}
