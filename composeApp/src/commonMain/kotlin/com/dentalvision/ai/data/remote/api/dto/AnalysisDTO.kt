package com.dentalvision.ai.data.remote.api.dto

import com.dentalvision.ai.domain.model.Analysis
import com.dentalvision.ai.domain.model.ToothDetection
import kotlinx.datetime.Instant
import kotlinx.serialization.SerialName
import kotlinx.serialization.Serializable

@Serializable
data class AnalysisDTO(
    @SerialName("id")
    val id: String,

    @SerialName("patient_id")
    val patientId: String,

    @SerialName("image_url")
    val imageUrl: String,

    @SerialName("analysis_date")
    val analysisDate: Long,

    @SerialName("total_teeth_detected")
    val totalTeethDetected: Int,

    @SerialName("total_caries_detected")
    val totalCariesDetected: Int,

    @SerialName("confidence_score")
    val confidenceScore: Double,

    @SerialName("status")
    val status: String,

    @SerialName("detections")
    val detections: List<ToothDetectionDTO> = emptyList(),

    @SerialName("notes")
    val notes: String? = null,

    @SerialName("performed_by")
    val performedBy: String? = null
)

@Serializable
data class ToothDetectionDTO(
    @SerialName("id")
    val id: String,

    @SerialName("analysis_id")
    val analysisId: String,

    @SerialName("tooth_number_fdi")
    val toothNumberFDI: Int,

    @SerialName("has_caries")
    val hasCaries: Boolean,

    @SerialName("confidence")
    val confidence: Double,

    @SerialName("bbox_x")
    val bboxX: Double,

    @SerialName("bbox_y")
    val bboxY: Double,

    @SerialName("bbox_width")
    val bboxWidth: Double,

    @SerialName("bbox_height")
    val bboxHeight: Double
)

@Serializable
data class AnalysisListResponse(
    @SerialName("analyses")
    val analyses: List<AnalysisDTO>,

    @SerialName("total")
    val total: Int
)

// Converters
fun AnalysisDTO.toDomain(): Analysis {
    return Analysis(
        id = id,
        patientId = patientId,
        imageUrl = imageUrl,
        analysisDate = Instant.fromEpochSeconds(analysisDate),
        totalTeethDetected = totalTeethDetected,
        totalCariesDetected = totalCariesDetected,
        confidenceScore = confidenceScore,
        status = when (status.lowercase()) {
            "pending" -> Analysis.AnalysisStatus.PENDING
            "in_progress" -> Analysis.AnalysisStatus.IN_PROGRESS
            "completed" -> Analysis.AnalysisStatus.COMPLETED
            "failed" -> Analysis.AnalysisStatus.FAILED
            else -> Analysis.AnalysisStatus.PENDING
        },
        detections = detections.map { it.toDomain() },
        notes = notes,
        performedBy = performedBy,
        synced = true
    )
}

fun ToothDetectionDTO.toDomain(): ToothDetection {
    return ToothDetection(
        id = id,
        analysisId = analysisId,
        toothNumberFDI = toothNumberFDI,
        hasCaries = hasCaries,
        confidence = confidence,
        boundingBox = ToothDetection.BoundingBox(
            x = bboxX,
            y = bboxY,
            width = bboxWidth,
            height = bboxHeight
        )
    )
}
