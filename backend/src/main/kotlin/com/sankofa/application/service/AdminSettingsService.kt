package com.sankofa.application.service

import com.fasterxml.jackson.databind.ObjectMapper
import jakarta.enterprise.context.ApplicationScoped
import jakarta.persistence.EntityManager
import jakarta.transaction.Transactional

/** Paramètres de l'administration, enregistrés en base sous forme de JSON. */
@ApplicationScoped
class AdminSettingsService(private val em: EntityManager, private val mapper: ObjectMapper) {
    private val key = "admin"

    @Suppress("UNCHECKED_CAST")
    fun get(): Map<String, Any?> {
        val raw = em.createNativeQuery("select value from app_settings where key = :k").setParameter("k", key)
            .resultList.firstOrNull() as String? ?: return emptyMap()
        return mapper.readValue(raw, Map::class.java) as Map<String, Any?>
    }

    @Transactional
    fun save(settings: Map<String, Any?>, by: String): Map<String, Any?> {
        val json = mapper.writeValueAsString(settings)
        em.createNativeQuery("""
            insert into app_settings(key, value, updated_at, updated_by) values(:k, :v, now(), :b)
            on conflict (key) do update set value = excluded.value, updated_at = now(), updated_by = excluded.updated_by
        """).setParameter("k", key).setParameter("v", json).setParameter("b", by).executeUpdate()
        return get()
    }
}
