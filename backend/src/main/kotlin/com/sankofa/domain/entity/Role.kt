package com.sankofa.domain.entity

import jakarta.persistence.*

@Entity
@Table(name = "roles")
class Role : BaseEntity() {
    @Column(nullable = false, unique = true, length = 80)
    lateinit var name: String

    @Column(length = 255)
    var description: String? = null
}
