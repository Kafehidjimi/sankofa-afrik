package com.sankofa.application.controller

import com.sankofa.application.dto.request.LoginRequest
import com.sankofa.application.dto.request.RegisterRequest
import com.sankofa.application.service.AuthService
import jakarta.ws.rs.*
import jakarta.ws.rs.core.MediaType

@Path("/api/auth")
@Produces(MediaType.APPLICATION_JSON)
@Consumes(MediaType.APPLICATION_JSON)
class AuthController(private val authService: AuthService) {
    @POST
    @Path("/register")
    fun register(request: RegisterRequest) = authService.register(request)

    @POST
    @Path("/login")
    fun login(request: LoginRequest) = authService.login(request)
}
