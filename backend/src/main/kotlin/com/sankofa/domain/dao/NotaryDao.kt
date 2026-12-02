package com.sankofa.domain.dao

import com.sankofa.domain.entity.AcquisitionNotaryAssignment
import com.sankofa.domain.entity.Notary
import com.sankofa.domain.entity.NotaryAppointment
import io.quarkus.hibernate.orm.panache.kotlin.PanacheRepositoryBase
import jakarta.enterprise.context.ApplicationScoped
import java.util.UUID

@ApplicationScoped
class NotaryDao : PanacheRepositoryBase<Notary, UUID> {
    fun findByEmail(email: String): Notary? = find("email", email.trim().lowercase()).firstResult()
    fun activeNotaries(): List<Notary> = list("status", com.sankofa.domain.entity.NotaryStatus.ACTIVE)
}

@ApplicationScoped
class NotaryAssignmentDao : PanacheRepositoryBase<AcquisitionNotaryAssignment, UUID> {
    fun findByPurchase(purchaseId: UUID): AcquisitionNotaryAssignment? = find("purchase.id", purchaseId).firstResult()
    fun findByNotary(notaryId: UUID): List<AcquisitionNotaryAssignment> = list("notary.id", notaryId)
}

@ApplicationScoped
class NotaryAppointmentDao : PanacheRepositoryBase<NotaryAppointment, UUID> {
    fun findByAssignment(assignmentId: UUID): List<NotaryAppointment> = list("assignment.id", assignmentId)
}
