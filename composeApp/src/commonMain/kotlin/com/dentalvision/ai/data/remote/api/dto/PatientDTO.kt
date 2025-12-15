package com.dentalvision.ai.data.remote.api.dto

import com.dentalvision.ai.domain.model.Patient
import kotlinx.datetime.Instant
import kotlinx.serialization.SerialName
import kotlinx.serialization.Serializable

/**
 * Data Transfer Object for Patient API requests/responses
 * Maps to Flask backend API schema
 */
@Serializable
data class PatientDTO(
    @SerialName("id")
    val id: String,

    @SerialName("name")
    val name: String,

    @SerialName("age")
    val age: Int,

    @SerialName("gender")
    val gender: String,     // "male", "female", "other"

    @SerialName("email")
    val email: String? = null,

    @SerialName("phone")
    val phone: String? = null,

    @SerialName("created_at")
    val createdAt: Long,    // Unix timestamp in seconds

    @SerialName("updated_at")
    val updatedAt: Long,    // Unix timestamp in seconds

    @SerialName("medical_history")
    val medicalHistory: String? = null,

    @SerialName("allergies")
    val allergies: String? = null,

    @SerialName("notes")
    val notes: String? = null
)

/**
 * Extension functions to convert between DTO and Domain model
 */

fun PatientDTO.toDomain(): Patient {
    return Patient(
        id = id,
        name = name,
        age = age,
        gender = when (gender.lowercase()) {
            "male" -> Patient.Gender.MALE
            "female" -> Patient.Gender.FEMALE
            else -> Patient.Gender.OTHER
        },
        email = email,
        phone = phone,
        createdAt = Instant.fromEpochSeconds(createdAt),
        updatedAt = Instant.fromEpochSeconds(updatedAt),
        medicalHistory = medicalHistory,
        allergies = allergies,
        notes = notes,
        synced = true
    )
}

fun Patient.toDTO(): PatientDTO {
    return PatientDTO(
        id = id,
        name = name,
        age = age,
        gender = gender.name.lowercase(),
        email = email,
        phone = phone,
        createdAt = createdAt.epochSeconds,
        updatedAt = updatedAt.epochSeconds,
        medicalHistory = medicalHistory,
        allergies = allergies,
        notes = notes
    )
}

/**
 * Request DTO for creating/updating patients
 */
@Serializable
data class CreatePatientRequest(
    @SerialName("name")
    val name: String,

    @SerialName("age")
    val age: Int,

    @SerialName("gender")
    val gender: String,

    @SerialName("email")
    val email: String? = null,

    @SerialName("phone")
    val phone: String? = null,

    @SerialName("medical_history")
    val medicalHistory: String? = null,

    @SerialName("allergies")
    val allergies: String? = null,

    @SerialName("notes")
    val notes: String? = null
)

/**
 * Response DTO for patient list
 */
@Serializable
data class PatientListResponse(
    @SerialName("patients")
    val patients: List<PatientDTO>,

    @SerialName("total")
    val total: Int
)
