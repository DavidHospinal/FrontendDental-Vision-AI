package com.dentalvision.ai.data.remote.api.dto

import com.dentalvision.ai.domain.model.Report
import kotlinx.datetime.Instant
import kotlinx.serialization.SerialName
import kotlinx.serialization.Serializable

@Serializable
data class ReportDTO(
    @SerialName("id")
    val id: String,

    @SerialName("analysis_id")
    val analysisId: String,

    @SerialName("patient_id")
    val patientId: String,

    @SerialName("report_date")
    val reportDate: Long,

    @SerialName("pdf_url")
    val pdfUrl: String? = null,

    @SerialName("summary")
    val summary: String,

    @SerialName("recommendations")
    val recommendations: String? = null,

    @SerialName("findings")
    val findings: List<FindingDTO> = emptyList(),

    @SerialName("generated_by")
    val generatedBy: String? = null,

    @SerialName("clinic_name")
    val clinicName: String? = null,

    @SerialName("clinic_logo")
    val clinicLogo: String? = null
)

@Serializable
data class FindingDTO(
    @SerialName("tooth_number_fdi")
    val toothNumberFDI: Int,

    @SerialName("description")
    val description: String,

    @SerialName("severity")
    val severity: String,

    @SerialName("recommended_treatment")
    val recommendedTreatment: String? = null
)

@Serializable
data class ReportListResponse(
    @SerialName("reports")
    val reports: List<ReportDTO>,

    @SerialName("total")
    val total: Int
)

// Converters
fun ReportDTO.toDomain(): Report {
    return Report(
        id = id,
        analysisId = analysisId,
        patientId = patientId,
        reportDate = Instant.fromEpochSeconds(reportDate),
        pdfUrl = pdfUrl,
        summary = summary,
        recommendations = recommendations,
        findings = findings.map { it.toDomain() },
        generatedBy = generatedBy,
        clinicName = clinicName,
        clinicLogo = clinicLogo,
        synced = true
    )
}

fun FindingDTO.toDomain(): Report.Finding {
    return Report.Finding(
        toothNumberFDI = toothNumberFDI,
        description = description,
        severity = when (severity.lowercase()) {
            "normal" -> Report.Finding.Severity.NORMAL
            "mild" -> Report.Finding.Severity.MILD
            "moderate" -> Report.Finding.Severity.MODERATE
            "severe" -> Report.Finding.Severity.SEVERE
            else -> Report.Finding.Severity.NORMAL
        },
        recommendedTreatment = recommendedTreatment
    )
}
