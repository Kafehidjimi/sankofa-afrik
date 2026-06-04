package com.sankofa.application.service

import jakarta.enterprise.context.ApplicationScoped
import jakarta.persistence.EntityManager
import jakarta.transaction.Transactional
import jakarta.ws.rs.NotFoundException
import java.time.LocalDateTime
import java.util.UUID

data class CmsPageRequest(
    val slug: String,
    val title: String,
    val subtitle: String? = null,
    val content: String? = null,
    val imageUrl: String? = null,
    val status: String? = "PUBLISHED",
    val seoTitle: String? = null,
    val seoDescription: String? = null
)

data class CmsSliderRequest(
    val title: String,
    val subtitle: String? = null,
    val imageUrl: String? = null,
    val videoUrl: String? = null,
    val ctaLabel: String? = null,
    val ctaUrl: String? = null,
    val displayOrder: Int? = 0,
    val active: Boolean? = true
)

data class CmsServiceRequest(
    val title: String,
    val description: String,
    val icon: String? = null,
    val imageUrl: String? = null,
    val displayOrder: Int? = 0,
    val active: Boolean? = true
)

data class CmsFaqRequest(
    val category: String,
    val question: String,
    val answer: String,
    val displayOrder: Int? = 0,
    val active: Boolean? = true
)

data class CmsSimpleRequest(
    val name: String,
    val title: String? = null,
    val description: String? = null,
    val imageUrl: String? = null,
    val linkUrl: String? = null,
    val displayOrder: Int? = 0,
    val active: Boolean? = true
)

data class CmsContactRequest(
    val fullName: String,
    val email: String,
    val phone: String? = null,
    val subject: String,
    val message: String
)

@ApplicationScoped
class CmsService(private val em: EntityManager) {

    fun publicSite(): Map<String, Any?> = mapOf(
        "sliders" to sliders(true),
        "services" to services(true),
        "faqs" to faqs(true),
        "testimonials" to simpleList("cms_testimonials", true),
        "partners" to simpleList("cms_partners", true),
        "team" to simpleList("cms_team", true),
        "realizations" to simpleList("cms_realizations", true),
        "settings" to settings()
    )

    fun page(slug: String): Map<String, Any?> {
        return em.createNativeQuery("""
            select id, slug, title, subtitle, content, image_url, status, seo_title, seo_description, created_at, updated_at
            from cms_pages where slug = ?1
        """).setParameter(1, slug).resultList.firstOrNull()?.let { pageRow(it as Array<*>) }
            ?: throw NotFoundException("Page CMS introuvable")
    }

    fun pages(): List<Map<String, Any?>> = em.createNativeQuery("""
        select id, slug, title, subtitle, content, image_url, status, seo_title, seo_description, created_at, updated_at
        from cms_pages order by slug
    """).resultList.map { pageRow(it as Array<*>) }

    @Transactional
    fun savePage(request: CmsPageRequest): Map<String, Any?> {
        val existing = em.createNativeQuery("select id from cms_pages where slug=?1")
            .setParameter(1, request.slug).resultList.firstOrNull()
        if (existing == null) {
            val id = UUID.randomUUID()
            em.createNativeQuery("""
                insert into cms_pages(id, slug, title, subtitle, content, image_url, status, seo_title, seo_description, created_at)
                values(?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10)
            """)
                .setParameter(1, id)
                .setParameter(2, request.slug)
                .setParameter(3, request.title)
                .setParameter(4, request.subtitle)
                .setParameter(5, request.content)
                .setParameter(6, request.imageUrl)
                .setParameter(7, request.status ?: "PUBLISHED")
                .setParameter(8, request.seoTitle)
                .setParameter(9, request.seoDescription)
                .setParameter(10, LocalDateTime.now())
                .executeUpdate()
        } else {
            val id = existing as UUID
            em.createNativeQuery("""
                update cms_pages set title=?2, subtitle=?3, content=?4, image_url=?5, status=?6, seo_title=?7, seo_description=?8, updated_at=?9
                where id=?1
            """)
                .setParameter(1, id)
                .setParameter(2, request.title)
                .setParameter(3, request.subtitle)
                .setParameter(4, request.content)
                .setParameter(5, request.imageUrl)
                .setParameter(6, request.status ?: "PUBLISHED")
                .setParameter(7, request.seoTitle)
                .setParameter(8, request.seoDescription)
                .setParameter(9, LocalDateTime.now())
                .executeUpdate()
        }
        return page(request.slug)
    }

    fun sliders(activeOnly: Boolean = false): List<Map<String, Any?>> {
        val where = if (activeOnly) "where active=true" else ""
        return em.createNativeQuery("""
            select id, title, subtitle, image_url, video_url, cta_label, cta_url, display_order, active, created_at
            from cms_sliders $where order by display_order asc, created_at desc
        """).resultList.map { sliderRow(it as Array<*>) }
    }

    @Transactional
    fun createSlider(request: CmsSliderRequest): Map<String, Any?> {
        val id = UUID.randomUUID()
        em.createNativeQuery("""
            insert into cms_sliders(id,title,subtitle,image_url,video_url,cta_label,cta_url,display_order,active,created_at)
            values(?1,?2,?3,?4,?5,?6,?7,?8,?9,?10)
        """)
            .setParameter(1, id).setParameter(2, request.title).setParameter(3, request.subtitle)
            .setParameter(4, request.imageUrl).setParameter(5, request.videoUrl).setParameter(6, request.ctaLabel)
            .setParameter(7, request.ctaUrl).setParameter(8, request.displayOrder ?: 0).setParameter(9, request.active ?: true)
            .setParameter(10, LocalDateTime.now()).executeUpdate()
        return sliders(false).first { it["id"] == id }
    }

    @Transactional
    fun updateSlider(id: UUID, request: CmsSliderRequest): Map<String, Any?> {
        em.createNativeQuery("""
            update cms_sliders set title=?2, subtitle=?3, image_url=?4, video_url=?5, cta_label=?6, cta_url=?7, display_order=?8, active=?9
            where id=?1
        """)
            .setParameter(1, id).setParameter(2, request.title).setParameter(3, request.subtitle)
            .setParameter(4, request.imageUrl).setParameter(5, request.videoUrl).setParameter(6, request.ctaLabel)
            .setParameter(7, request.ctaUrl).setParameter(8, request.displayOrder ?: 0).setParameter(9, request.active ?: true)
            .executeUpdate()
        return sliders(false).first { it["id"] == id }
    }

    @Transactional
    fun deleteSlider(id: UUID) = em.createNativeQuery("delete from cms_sliders where id=?1").setParameter(1, id).executeUpdate()

    fun services(activeOnly: Boolean = false): List<Map<String, Any?>> {
        val where = if (activeOnly) "where active=true" else ""
        return em.createNativeQuery("""
            select id, title, description, icon, image_url, display_order, active, created_at
            from cms_services $where order by display_order asc, created_at desc
        """).resultList.map { serviceRow(it as Array<*>) }
    }

    @Transactional
    fun createService(request: CmsServiceRequest): Map<String, Any?> {
        val id = UUID.randomUUID()
        em.createNativeQuery("""
            insert into cms_services(id,title,description,icon,image_url,display_order,active,created_at)
            values(?1,?2,?3,?4,?5,?6,?7,?8)
        """)
            .setParameter(1, id).setParameter(2, request.title).setParameter(3, request.description)
            .setParameter(4, request.icon).setParameter(5, request.imageUrl).setParameter(6, request.displayOrder ?: 0)
            .setParameter(7, request.active ?: true).setParameter(8, LocalDateTime.now()).executeUpdate()
        return services(false).first { it["id"] == id }
    }

    @Transactional
    fun updateService(id: UUID, request: CmsServiceRequest): Map<String, Any?> {
        em.createNativeQuery("""
            update cms_services set title=?2, description=?3, icon=?4, image_url=?5, display_order=?6, active=?7 where id=?1
        """)
            .setParameter(1, id).setParameter(2, request.title).setParameter(3, request.description)
            .setParameter(4, request.icon).setParameter(5, request.imageUrl).setParameter(6, request.displayOrder ?: 0)
            .setParameter(7, request.active ?: true).executeUpdate()
        return services(false).first { it["id"] == id }
    }

    @Transactional
    fun deleteService(id: UUID) = em.createNativeQuery("delete from cms_services where id=?1").setParameter(1, id).executeUpdate()

    fun faqs(activeOnly: Boolean = false): List<Map<String, Any?>> {
        val where = if (activeOnly) "where active=true" else ""
        return em.createNativeQuery("""
            select id, category, question, answer, display_order, active, created_at
            from cms_faq $where order by category, display_order asc
        """).resultList.map { faqRow(it as Array<*>) }
    }

    @Transactional
    fun createFaq(request: CmsFaqRequest): Map<String, Any?> {
        val id = UUID.randomUUID()
        em.createNativeQuery("""
            insert into cms_faq(id,category,question,answer,display_order,active,created_at)
            values(?1,?2,?3,?4,?5,?6,?7)
        """)
            .setParameter(1, id).setParameter(2, request.category).setParameter(3, request.question)
            .setParameter(4, request.answer).setParameter(5, request.displayOrder ?: 0).setParameter(6, request.active ?: true)
            .setParameter(7, LocalDateTime.now()).executeUpdate()
        return faqs(false).first { it["id"] == id }
    }

    @Transactional
    fun updateFaq(id: UUID, request: CmsFaqRequest): Map<String, Any?> {
        em.createNativeQuery("""
            update cms_faq set category=?2, question=?3, answer=?4, display_order=?5, active=?6 where id=?1
        """)
            .setParameter(1, id).setParameter(2, request.category).setParameter(3, request.question)
            .setParameter(4, request.answer).setParameter(5, request.displayOrder ?: 0).setParameter(6, request.active ?: true)
            .executeUpdate()
        return faqs(false).first { it["id"] == id }
    }

    @Transactional
    fun deleteFaq(id: UUID) = em.createNativeQuery("delete from cms_faq where id=?1").setParameter(1, id).executeUpdate()

    fun testimonials() = simpleList("cms_testimonials", false)
    fun partners() = simpleList("cms_partners", false)
    fun team() = simpleList("cms_team", false)
    fun realizations() = simpleList("cms_realizations", false)

    @Transactional
    fun createSimple(table: String, request: CmsSimpleRequest): Map<String, Any?> {
        val id = UUID.randomUUID()
        em.createNativeQuery("""
            insert into $table(id,name,title,description,image_url,link_url,display_order,active,created_at)
            values(?1,?2,?3,?4,?5,?6,?7,?8,?9)
        """)
            .setParameter(1, id).setParameter(2, request.name).setParameter(3, request.title)
            .setParameter(4, request.description).setParameter(5, request.imageUrl).setParameter(6, request.linkUrl)
            .setParameter(7, request.displayOrder ?: 0).setParameter(8, request.active ?: true)
            .setParameter(9, LocalDateTime.now()).executeUpdate()
        return simpleList(table, false).first { it["id"] == id }
    }

    @Transactional
    fun updateSimple(table: String, id: UUID, request: CmsSimpleRequest): Map<String, Any?> {
        em.createNativeQuery("""
            update $table set name=?2, title=?3, description=?4, image_url=?5, link_url=?6, display_order=?7, active=?8 where id=?1
        """)
            .setParameter(1, id).setParameter(2, request.name).setParameter(3, request.title)
            .setParameter(4, request.description).setParameter(5, request.imageUrl).setParameter(6, request.linkUrl)
            .setParameter(7, request.displayOrder ?: 0).setParameter(8, request.active ?: true).executeUpdate()
        return simpleList(table, false).first { it["id"] == id }
    }

    @Transactional
    fun deleteSimple(table: String, id: UUID) = em.createNativeQuery("delete from $table where id=?1").setParameter(1, id).executeUpdate()

    @Transactional
    fun contact(request: CmsContactRequest): Map<String, Any?> {
        val id = UUID.randomUUID()
        em.createNativeQuery("""
            insert into cms_contacts(id, full_name, email, phone, subject, message, status, created_at)
            values(?1,?2,?3,?4,?5,?6,'NEW',?7)
        """)
            .setParameter(1, id).setParameter(2, request.fullName).setParameter(3, request.email)
            .setParameter(4, request.phone).setParameter(5, request.subject).setParameter(6, request.message)
            .setParameter(7, LocalDateTime.now()).executeUpdate()
        return mapOf("id" to id, "status" to "NEW")
    }

    fun contacts(): List<Map<String, Any?>> = em.createNativeQuery("""
        select id, full_name, email, phone, subject, message, status, created_at
        from cms_contacts order by created_at desc
    """).resultList.map {
        val r = it as Array<*>
        mapOf("id" to r[0], "fullName" to r[1], "email" to r[2], "phone" to r[3], "subject" to r[4], "message" to r[5], "status" to r[6], "createdAt" to r[7])
    }

    fun settings(): Map<String, Any?> = em.createNativeQuery("select key, value from cms_settings").resultList.associate {
        val r = it as Array<*>
        r[0].toString() to r[1]
    }

    @Transactional
    fun saveSetting(key: String, value: String): Map<String, Any?> {
        val exists = em.createNativeQuery("select key from cms_settings where key=?1").setParameter(1, key).resultList.isNotEmpty()
        if (exists) em.createNativeQuery("update cms_settings set value=?2, updated_at=?3 where key=?1").setParameter(1, key).setParameter(2, value).setParameter(3, LocalDateTime.now()).executeUpdate()
        else em.createNativeQuery("insert into cms_settings(key,value,created_at) values(?1,?2,?3)").setParameter(1, key).setParameter(2, value).setParameter(3, LocalDateTime.now()).executeUpdate()
        return settings()
    }

    private fun simpleList(table: String, activeOnly: Boolean): List<Map<String, Any?>> {
        val where = if (activeOnly) "where active=true" else ""
        return em.createNativeQuery("""
            select id, name, title, description, image_url, link_url, display_order, active, created_at
            from $table $where order by display_order asc, created_at desc
        """).resultList.map {
            val r = it as Array<*>
            mapOf("id" to r[0], "name" to r[1], "title" to r[2], "description" to r[3], "imageUrl" to r[4], "linkUrl" to r[5], "displayOrder" to r[6], "active" to r[7], "createdAt" to r[8])
        }
    }

    private fun pageRow(r: Array<*>) = mapOf("id" to r[0], "slug" to r[1], "title" to r[2], "subtitle" to r[3], "content" to r[4], "imageUrl" to r[5], "status" to r[6], "seoTitle" to r[7], "seoDescription" to r[8], "createdAt" to r[9], "updatedAt" to r[10])
    private fun sliderRow(r: Array<*>) = mapOf("id" to r[0], "title" to r[1], "subtitle" to r[2], "imageUrl" to r[3], "videoUrl" to r[4], "ctaLabel" to r[5], "ctaUrl" to r[6], "displayOrder" to r[7], "active" to r[8], "createdAt" to r[9])
    private fun serviceRow(r: Array<*>) = mapOf("id" to r[0], "title" to r[1], "description" to r[2], "icon" to r[3], "imageUrl" to r[4], "displayOrder" to r[5], "active" to r[6], "createdAt" to r[7])
    private fun faqRow(r: Array<*>) = mapOf("id" to r[0], "category" to r[1], "question" to r[2], "answer" to r[3], "displayOrder" to r[4], "active" to r[5], "createdAt" to r[6])
}