package com.sankofa.domain.entity

import jakarta.persistence.*

enum class UserStatus { ACTIVE, INACTIVE, SUSPENDED, DELETED }
enum class KycStatus { NOT_STARTED, PENDING, UNDER_REVIEW, APPROVED, REJECTED, COMPLEMENT_REQUIRED }

@Entity
@Table(name = "users")
class User : BaseEntity() {
    @Column(name = "first_name", nullable = false, length = 100)
    lateinit var firstName: String

    @Column(name = "last_name", nullable = false, length = 100)
    lateinit var lastName: String

    @Column(nullable = false, unique = true, length = 150)
    lateinit var email: String

    @Column(nullable = false, unique = true, length = 30)
    lateinit var phone: String

    @Column(name = "password_hash", nullable = false)
    lateinit var passwordHash: String

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    var status: UserStatus = UserStatus.ACTIVE

    @Enumerated(EnumType.STRING)
    @Column(name = "kyc_status", nullable = false, length = 30)
    var kycStatus: KycStatus = KycStatus.NOT_STARTED

    @Column(name = "trust_score", nullable = false)
    var trustScore: Int = 50

    @ManyToMany(fetch = FetchType.LAZY)
    @JoinTable(
        name = "user_roles",
        joinColumns = [JoinColumn(name = "user_id")],
        inverseJoinColumns = [JoinColumn(name = "role_id")]
    )
    var roles: MutableSet<Role> = mutableSetOf()
}
