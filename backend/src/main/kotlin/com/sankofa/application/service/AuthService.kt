package com.sankofa.application.service

import com.sankofa.application.dto.request.LoginRequest
import com.sankofa.application.dto.request.RegisterRequest
import com.sankofa.application.dto.response.AuthResponse
import com.sankofa.application.security.PasswordHasher
import com.sankofa.application.security.TokenService
import com.sankofa.domain.dao.UserDao
import com.sankofa.domain.dao.RoleDao
import com.sankofa.domain.entity.User
import jakarta.enterprise.context.ApplicationScoped
import jakarta.transaction.Transactional
import jakarta.ws.rs.BadRequestException
import jakarta.ws.rs.NotAuthorizedException
import com.sankofa.domain.entity.UserStatus

@ApplicationScoped
class AuthService(
    private val userDao: UserDao,
    private val roleDao: RoleDao,
    private val hasher: PasswordHasher,
    private val tokens: TokenService
) {

    @Transactional
    fun register(request: RegisterRequest): AuthResponse {
        if (request.password.length < 8) {
            throw BadRequestException("Le mot de passe doit contenir au moins 8 caractères")
        }
        if (userDao.existsByEmail(request.email.trim().lowercase())) {
            throw BadRequestException("Un compte existe déjà avec cet email")
        }
        val user = User().apply {
            firstName = request.firstName.trim()
            lastName = request.lastName.trim()
            email = request.email.trim().lowercase()
            phone = request.phone.trim()
            passwordHash = hasher.hash(request.password)
        }
        roleDao.findByName("CLIENT")?.let { user.roles.add(it) }
        userDao.persist(user)
        return AuthResponse(token = tokens.issue(user), user = UserMapper.toResponse(user))
    }

    @Transactional
    fun login(request: LoginRequest): AuthResponse {
        val user = userDao.findByEmail(request.email.trim().lowercase())
            ?: throw NotAuthorizedException("Identifiants invalides", "Bearer")
        if (!hasher.matches(request.password, user.passwordHash)) throw NotAuthorizedException("Identifiants invalides", "Bearer")
        if (user.status != UserStatus.ACTIVE) throw NotAuthorizedException("Compte désactivé", "Bearer")
        return AuthResponse(token = tokens.issue(user), user = UserMapper.toResponse(user))
    }

    @Transactional
    fun me(email: String) = UserMapper.toResponse(
        userDao.findByEmail(email.trim().lowercase()) ?: throw NotAuthorizedException("Utilisateur introuvable", "Bearer")
    )
}
