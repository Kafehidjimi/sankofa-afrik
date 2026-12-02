package com.sankofa.application.controller

import jakarta.annotation.security.RolesAllowed
import com.sankofa.application.security.Roles
import jakarta.annotation.security.PermitAll

import com.sankofa.application.service.*
import jakarta.ws.rs.*
import jakarta.ws.rs.core.MediaType
import java.util.UUID

@RolesAllowed(Roles.SUPER_ADMIN, Roles.ADMIN)
@Path("/api/cms")
@Produces(MediaType.APPLICATION_JSON)
@Consumes(MediaType.APPLICATION_JSON)
class CmsController(private val service: CmsService) {

    @PermitAll
    @GET
    @Path("/public")
    fun publicSite() = service.publicSite()

    @PermitAll
    @GET
    @Path("/pages")
    fun pages() = service.pages()

    @PermitAll
    @GET
    @Path("/pages/{slug}")
    fun page(@PathParam("slug") slug: String) = service.page(slug)

    @POST
    @Path("/pages")
    fun savePage(request: CmsPageRequest) = service.savePage(request)

    @PermitAll
    @GET
    @Path("/sliders")
    fun sliders() = service.sliders(false)

    @POST
    @Path("/sliders")
    fun createSlider(request: CmsSliderRequest) = service.createSlider(request)

    @PUT
    @Path("/sliders/{id}")
    fun updateSlider(@PathParam("id") id: UUID, request: CmsSliderRequest) = service.updateSlider(id, request)

    @DELETE
    @Path("/sliders/{id}")
    fun deleteSlider(@PathParam("id") id: UUID) = mapOf("deleted" to service.deleteSlider(id))

    @PermitAll
    @GET
    @Path("/services")
    fun cmsServices() = service.services(false)

    @POST
    @Path("/services")
    fun createService(request: CmsServiceRequest) = service.createService(request)

    @PUT
    @Path("/services/{id}")
    fun updateService(@PathParam("id") id: UUID, request: CmsServiceRequest) = service.updateService(id, request)

    @DELETE
    @Path("/services/{id}")
    fun deleteService(@PathParam("id") id: UUID) = mapOf("deleted" to service.deleteService(id))

    @PermitAll
    @GET
    @Path("/faq")
    fun faq() = service.faqs(false)

    @POST
    @Path("/faq")
    fun createFaq(request: CmsFaqRequest) = service.createFaq(request)

    @PUT
    @Path("/faq/{id}")
    fun updateFaq(@PathParam("id") id: UUID, request: CmsFaqRequest) = service.updateFaq(id, request)

    @DELETE
    @Path("/faq/{id}")
    fun deleteFaq(@PathParam("id") id: UUID) = mapOf("deleted" to service.deleteFaq(id))

    @PermitAll
    @GET
    @Path("/testimonials")
    fun testimonials() = service.testimonials()

    @POST
    @Path("/testimonials")
    fun createTestimonial(request: CmsSimpleRequest) = service.createSimple("cms_testimonials", request)

    @PUT
    @Path("/testimonials/{id}")
    fun updateTestimonial(@PathParam("id") id: UUID, request: CmsSimpleRequest) = service.updateSimple("cms_testimonials", id, request)

    @DELETE
    @Path("/testimonials/{id}")
    fun deleteTestimonial(@PathParam("id") id: UUID) = mapOf("deleted" to service.deleteSimple("cms_testimonials", id))

    @PermitAll
    @GET
    @Path("/partners")
    fun partners() = service.partners()

    @POST
    @Path("/partners")
    fun createPartner(request: CmsSimpleRequest) = service.createSimple("cms_partners", request)

    @PUT
    @Path("/partners/{id}")
    fun updatePartner(@PathParam("id") id: UUID, request: CmsSimpleRequest) = service.updateSimple("cms_partners", id, request)

    @DELETE
    @Path("/partners/{id}")
    fun deletePartner(@PathParam("id") id: UUID) = mapOf("deleted" to service.deleteSimple("cms_partners", id))

    @PermitAll
    @GET
    @Path("/team")
    fun team() = service.team()

    @POST
    @Path("/team")
    fun createTeam(request: CmsSimpleRequest) = service.createSimple("cms_team", request)

    @PUT
    @Path("/team/{id}")
    fun updateTeam(@PathParam("id") id: UUID, request: CmsSimpleRequest) = service.updateSimple("cms_team", id, request)

    @DELETE
    @Path("/team/{id}")
    fun deleteTeam(@PathParam("id") id: UUID) = mapOf("deleted" to service.deleteSimple("cms_team", id))


    @PermitAll
    @GET
    @Path("/realizations")
    fun realizations() = service.realizations()

    @POST
    @Path("/realizations")
    fun createRealization(request: CmsSimpleRequest) = service.createSimple("cms_realizations", request)

    @PUT
    @Path("/realizations/{id}")
    fun updateRealization(@PathParam("id") id: UUID, request: CmsSimpleRequest) = service.updateSimple("cms_realizations", id, request)

    @DELETE
    @Path("/realizations/{id}")
    fun deleteRealization(@PathParam("id") id: UUID) = mapOf("deleted" to service.deleteSimple("cms_realizations", id))

    @PermitAll
    @POST
    @Path("/contacts")
    fun contact(request: CmsContactRequest) = service.contact(request)

    @GET
    @Path("/contacts")
    fun contacts() = service.contacts()

    @PermitAll
    @GET
    @Path("/settings")
    fun settings() = service.settings()

    @PUT
    @Path("/settings/{key}")
    fun saveSetting(@PathParam("key") key: String, body: Map<String, String>) = service.saveSetting(key, body["value"] ?: "")
}