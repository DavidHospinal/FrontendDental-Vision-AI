package com.dentalvision.ai.data.remote.api

import com.dentalvision.ai.data.remote.api.dto.*
import io.ktor.client.*
import io.ktor.client.call.*
import io.ktor.client.request.*
import io.ktor.client.request.forms.*
import io.ktor.http.*

/**
 * API client for Dental Vision Backend
 * Base URL: https://backenddental-vision-ai.onrender.com
 */
class DentalVisionApi(
    private val httpClient: HttpClient,
    private val baseUrl: String = "https://backenddental-vision-ai.onrender.com"
) {
    // ========== AUTHENTICATION ==========

    /**
     * Login user and receive JWT token
     * POST /api/auth/login
     */
    suspend fun login(username: String, password: String): Result<LoginResponse> = runCatching {
        httpClient.post("$baseUrl/api/auth/login") {
            contentType(ContentType.Application.Json)
            setBody(LoginRequest(username = username, password = password))
        }.body()
    }

    /**
     * Logout user
     * POST /api/auth/logout
     */
    suspend fun logout(): Result<Unit> = runCatching {
        httpClient.post("$baseUrl/api/auth/logout")
    }

    // ========== PATIENTS ==========

    /**
     * Get all patients
     * GET /api/patients
     */
    suspend fun getPatients(
        page: Int = 1,
        limit: Int = 50
    ): Result<PatientListResponse> = runCatching {
        httpClient.get("$baseUrl/api/patients") {
            parameter("page", page)
            parameter("limit", limit)
        }.body()
    }

    /**
     * Get patient by ID
     * GET /api/patients/{id}
     */
    suspend fun getPatientById(id: String): Result<PatientDTO> = runCatching {
        httpClient.get("$baseUrl/api/patients/$id").body()
    }

    /**
     * Create new patient
     * POST /api/patients
     */
    suspend fun createPatient(request: CreatePatientRequest): Result<PatientDTO> = runCatching {
        httpClient.post("$baseUrl/api/patients") {
            contentType(ContentType.Application.Json)
            setBody(request)
        }.body()
    }

    /**
     * Update existing patient
     * PUT /api/patients/{id}
     */
    suspend fun updatePatient(id: String, request: CreatePatientRequest): Result<PatientDTO> = runCatching {
        httpClient.put("$baseUrl/api/patients/$id") {
            contentType(ContentType.Application.Json)
            setBody(request)
        }.body()
    }

    /**
     * Delete patient
     * DELETE /api/patients/{id}
     */
    suspend fun deletePatient(id: String): Result<Unit> = runCatching {
        httpClient.delete("$baseUrl/api/patients/$id")
    }

    // ========== ANALYSIS ==========

    /**
     * Submit dental image for analysis
     * POST /api/analysis
     *
     * @param patientId Patient ID
     * @param imageData Image file bytes
     * @param imageName Image filename
     */
    suspend fun submitAnalysis(
        patientId: String,
        imageData: ByteArray,
        imageName: String
    ): Result<AnalysisDTO> = runCatching {
        httpClient.submitFormWithBinaryData(
            url = "$baseUrl/api/analysis",
            formData = formData {
                append("patient_id", patientId)
                append("image", imageData, Headers.build {
                    append(HttpHeaders.ContentType, "image/jpeg")
                    append(HttpHeaders.ContentDisposition, "filename=\"$imageName\"")
                })
            }
        ).body()
    }

    /**
     * Get analysis by ID
     * GET /api/analysis/{id}
     */
    suspend fun getAnalysisById(id: String): Result<AnalysisDTO> = runCatching {
        httpClient.get("$baseUrl/api/analysis/$id").body()
    }

    /**
     * Get all analyses for a patient
     * GET /api/analysis/patient/{patientId}
     */
    suspend fun getPatientAnalyses(patientId: String): Result<AnalysisListResponse> = runCatching {
        httpClient.get("$baseUrl/api/analysis/patient/$patientId").body()
    }

    // ========== REPORTS ==========

    /**
     * Generate PDF report for an analysis
     * POST /api/reports/generate
     */
    suspend fun generateReport(analysisId: String): Result<ReportDTO> = runCatching {
        httpClient.post("$baseUrl/api/reports/generate") {
            contentType(ContentType.Application.Json)
            setBody(GenerateReportRequest(analysisId = analysisId))
        }.body()
    }

    /**
     * Download PDF report
     * GET /api/reports/{id}
     */
    suspend fun downloadReport(reportId: String): Result<ByteArray> = runCatching {
        httpClient.get("$baseUrl/api/reports/$reportId").body()
    }

    /**
     * Get all reports for a patient
     * GET /api/reports/patient/{patientId}
     */
    suspend fun getPatientReports(patientId: String): Result<ReportListResponse> = runCatching {
        httpClient.get("$baseUrl/api/reports/patient/$patientId").body()
    }
}

// ========== REQUEST/RESPONSE DTOs ==========

@kotlinx.serialization.Serializable
data class LoginRequest(
    val username: String,
    val password: String
)

@kotlinx.serialization.Serializable
data class LoginResponse(
    val token: String,
    val user: UserDTO
)

@kotlinx.serialization.Serializable
data class UserDTO(
    val id: String,
    val username: String,
    val email: String? = null
)

@kotlinx.serialization.Serializable
data class GenerateReportRequest(
    @kotlinx.serialization.SerialName("analysis_id")
    val analysisId: String
)
