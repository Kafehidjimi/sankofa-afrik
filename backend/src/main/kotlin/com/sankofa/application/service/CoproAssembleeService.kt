package com.sankofa.application.service

import com.sankofa.application.dto.request.*
import jakarta.enterprise.context.ApplicationScoped
import jakarta.persistence.EntityManager
import jakarta.transaction.Transactional
import java.time.LocalDateTime
import java.util.UUID

@ApplicationScoped
class CoproAssembleeService(private val em: EntityManager) {
    fun listAssemblies(): List<Map<String, Any?>> = em.createNativeQuery("""
        select a.id, a.reference, a.title, a.assembly_type, a.meeting_date, a.meeting_time, a.location,
               a.agenda, a.status, a.quorum_required, a.quorum_reached, c.name as copropriete_name
        from copropriete_assemblies a join coproprietes c on c.id=a.copropriete_id
        order by a.created_at desc
    """).resultList.map { r ->
        val a = r as Array<Any?>
        mapOf("id" to a[0], "reference" to a[1], "title" to a[2], "assemblyType" to a[3], "meetingDate" to a[4], "meetingTime" to a[5], "location" to a[6], "agenda" to a[7], "status" to a[8], "quorumRequired" to a[9], "quorumReached" to a[10], "coproprieteName" to a[11])
    }

    fun listResolutions(assemblyId: UUID): List<Map<String, Any?>> = em.createNativeQuery("""
        select id, title, description, resolution_order, status, votes_for, votes_against, votes_abstention
        from copropriete_assembly_resolutions where assembly_id=:id order by resolution_order asc
    """).setParameter("id", assemblyId).resultList.map { r ->
        val a = r as Array<Any?>
        mapOf("id" to a[0], "title" to a[1], "description" to a[2], "resolutionOrder" to a[3], "status" to a[4], "votesFor" to a[5], "votesAgainst" to a[6], "votesAbstention" to a[7])
    }

    fun listAttendance(assemblyId: UUID): List<Map<String, Any?>> = em.createNativeQuery("""
        select att.id, o.full_name, o.email, l.lot_reference, att.attendance_status, att.proxy_name
        from copropriete_assembly_attendance att
        join coproprietaires o on o.id=att.owner_id
        left join copropriete_lots l on l.id=att.lot_id
        where att.assembly_id=:id order by o.full_name
    """).setParameter("id", assemblyId).resultList.map { r ->
        val a = r as Array<Any?>
        mapOf("id" to a[0], "ownerName" to a[1], "ownerEmail" to a[2], "lotReference" to a[3], "attendanceStatus" to a[4], "proxyName" to a[5])
    }

    @Transactional
    fun createAssembly(req: CoproAssemblyCreateRequest): Map<String, Any?> {
        val id = UUID.randomUUID()
        val ref = "AG-${System.currentTimeMillis()}"
        em.createNativeQuery("""
            insert into copropriete_assemblies(id, reference, copropriete_id, title, assembly_type, meeting_date, meeting_time, location, agenda, status, quorum_required, created_at)
            values(:id, :ref, :copro, :title, :type, :date, :time, :location, :agenda, 'DRAFT', :quorum, now())
        """).setParameter("id", id).setParameter("ref", ref).setParameter("copro", req.coproprieteId).setParameter("title", req.title).setParameter("type", req.assemblyType).setParameter("date", req.meetingDate).setParameter("time", req.meetingTime).setParameter("location", req.location).setParameter("agenda", req.agenda).setParameter("quorum", req.quorumRequired).executeUpdate()
        return mapOf("id" to id, "reference" to ref, "status" to "DRAFT")
    }

    @Transactional
    fun createResolution(req: CoproResolutionCreateRequest): Map<String, Any?> {
        val id = UUID.randomUUID()
        em.createNativeQuery("""
            insert into copropriete_assembly_resolutions(id, assembly_id, title, description, resolution_order, status, created_at)
            values(:id, :assembly, :title, :description, :ord, 'OPEN', now())
        """).setParameter("id", id).setParameter("assembly", req.assemblyId).setParameter("title", req.title).setParameter("description", req.description).setParameter("ord", req.resolutionOrder).executeUpdate()
        return mapOf("id" to id, "status" to "OPEN")
    }

    @Transactional
    fun markAttendance(req: CoproAttendanceRequest): Map<String, Any?> {
        val id = UUID.randomUUID()
        em.createNativeQuery("""
            insert into copropriete_assembly_attendance(id, assembly_id, owner_id, lot_id, attendance_status, proxy_name, signed_at, created_at)
            values(:id, :assembly, :owner, :lot, :status, :proxy, now(), now())
            on conflict(assembly_id, owner_id, lot_id) do update set attendance_status=:status, proxy_name=:proxy, updated_at=now()
        """).setParameter("id", id).setParameter("assembly", req.assemblyId).setParameter("owner", req.ownerId).setParameter("lot", req.lotId).setParameter("status", req.attendanceStatus).setParameter("proxy", req.proxyName).executeUpdate()
        updateQuorum(req.assemblyId)
        return mapOf("status" to "OK")
    }

    @Transactional
    fun vote(req: CoproVoteRequest): Map<String, Any?> {
        val id = UUID.randomUUID()
        em.createNativeQuery("""
            insert into copropriete_assembly_votes(id, resolution_id, owner_id, vote_value, created_at)
            values(:id, :resolution, :owner, :vote, now())
            on conflict(resolution_id, owner_id) do update set vote_value=:vote, updated_at=now()
        """).setParameter("id", id).setParameter("resolution", req.resolutionId).setParameter("owner", req.ownerId).setParameter("vote", req.voteValue).executeUpdate()
        em.createNativeQuery("""
            update copropriete_assembly_resolutions r set
              votes_for=(select count(*) from copropriete_assembly_votes v where v.resolution_id=r.id and v.vote_value='FOR'),
              votes_against=(select count(*) from copropriete_assembly_votes v where v.resolution_id=r.id and v.vote_value='AGAINST'),
              votes_abstention=(select count(*) from copropriete_assembly_votes v where v.resolution_id=r.id and v.vote_value='ABSTENTION'),
              status='VOTED', updated_at=now()
            where r.id=:resolution
        """).setParameter("resolution", req.resolutionId).executeUpdate()
        return mapOf("status" to "VOTED")
    }

    @Transactional
    fun closeAssembly(id: UUID): Map<String, Any?> {
        em.createNativeQuery("update copropriete_assemblies set status='CLOSED', updated_at=now() where id=:id").setParameter("id", id).executeUpdate()
        val docId = UUID.randomUUID()
        em.createNativeQuery("""
            insert into copropriete_assembly_documents(id, assembly_id, title, document_type, file_url, status, created_at)
            values(:doc, :id, 'Proces-verbal assemblee generale', 'PV', '/documents/coproprietes/pv-' || :id || '.pdf', 'GENERATED', now())
        """).setParameter("doc", docId).setParameter("id", id).executeUpdate()
        return mapOf("status" to "CLOSED", "pvGenerated" to true)
    }

    private fun updateQuorum(id: UUID) {
        em.createNativeQuery("""
            update copropriete_assemblies a set quorum_reached = (
              select case when count(*) = 0 then false else
                ((select count(*) from copropriete_assembly_attendance aa where aa.assembly_id=a.id and aa.attendance_status in ('PRESENT','REPRESENTED')) * 100.0 / count(*)) >= a.quorum_required
              end
              from copropriete_assembly_attendance allatt where allatt.assembly_id=a.id
            ) where a.id=:id
        """).setParameter("id", id).executeUpdate()
    }
}
