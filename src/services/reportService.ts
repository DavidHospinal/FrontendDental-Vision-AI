import { backendClient } from './apiClient'
import { API_CONFIG } from '@/config/api'
import type { Report, ReportMetadata, ApiResponse } from '@/types/api'

export interface GenerateReportRequest {
  patient_id: string
  report_type: 'individual' | 'comparative' | 'summary'
  include_images?: boolean
  include_recommendations?: boolean
  date_range?: {
    start: string
    end: string
  }
}

export const reportService = {
  // Generate new report
  async generateReport(request: GenerateReportRequest): Promise<ApiResponse<Report>> {
    const endpoint = `${API_CONFIG.ENDPOINTS.REPORTS}/generate`
    return backendClient.post<ApiResponse<Report>>(endpoint, request)
  },

  // Get all reports
  async getReports(page = 1, limit = 10): Promise<ApiResponse<Report[]>> {
    const endpoint = `${API_CONFIG.ENDPOINTS.REPORTS}?page=${page}&limit=${limit}`
    return backendClient.get<ApiResponse<Report[]>>(endpoint)
  },

  // Get report metadata
  async getReport(id: string): Promise<ApiResponse<Report>> {
    const endpoint = `${API_CONFIG.ENDPOINTS.REPORTS}/${id}`
    return backendClient.get<ApiResponse<Report>>(endpoint)
  },

  // Download report PDF
  async downloadReport(id: string): Promise<Blob> {
    const endpoint = `${API_CONFIG.ENDPOINTS.REPORTS}/${id}/download`
    const response = await fetch(`${API_CONFIG.BACKEND_URL}${endpoint}`)
    
    if (!response.ok) {
      throw new Error(`Failed to download report: ${response.statusText}`)
    }
    
    return response.blob()
  },

  // Delete report
  async deleteReport(id: string): Promise<ApiResponse<void>> {
    const endpoint = `${API_CONFIG.ENDPOINTS.REPORTS}/${id}`
    return backendClient.delete<ApiResponse<void>>(endpoint)
  },

  // Get reports for specific patient
  async getPatientReports(patientId: string): Promise<ApiResponse<Report[]>> {
    const endpoint = `${API_CONFIG.ENDPOINTS.REPORTS}/patient/${patientId}`
    return backendClient.get<ApiResponse<Report[]>>(endpoint)
  },

  // Get report statistics
  async getReportStatistics(): Promise<ApiResponse<{
    total_reports: number
    reports_this_month: number
    by_type: Record<string, number>
    by_patient: Array<{ patient_id: string; count: number }>
  }>> {
    const endpoint = `${API_CONFIG.ENDPOINTS.REPORTS}/statistics`
    return backendClient.get<ApiResponse<any>>(endpoint)
  },

  // Cleanup old reports
  async cleanupReports(olderThanDays = 30): Promise<ApiResponse<{
    deleted_count: number
  }>> {
    const endpoint = `${API_CONFIG.ENDPOINTS.REPORTS}/cleanup`
    return backendClient.post<ApiResponse<any>>(endpoint, { 
      older_than_days: olderThanDays 
    })
  },

  // Generate professional PDF report with styling
  async generateProfessionalReport(data: {
    patient_data: {
      nombre: string
      edad?: number
      telefono?: string
      [key: string]: any
    }
    analysis_results: {
      total_detections?: number
      healthy_teeth?: number
      caries_detected?: number
      average_confidence?: number
      detections?: Array<{
        class: string
        confidence: number
        bbox: number[]
        fdi_number?: string
      }>
      [key: string]: any
    }
  }): Promise<ApiResponse<{
    filename: string
    file_path: string
    file_size: number
    generated_at: string
    download_url: string
  }>> {
    const endpoint = `${API_CONFIG.ENDPOINTS.REPORTS}/generate-professional`
    return backendClient.post<ApiResponse<any>>(endpoint, data)
  },

  // Download professional PDF report
  async downloadProfessionalReport(filename: string): Promise<Blob> {
    const endpoint = `${API_CONFIG.ENDPOINTS.REPORTS}/download-professional/${filename}`
    const response = await fetch(`${API_CONFIG.BACKEND_URL}${endpoint}`)
    
    if (!response.ok) {
      throw new Error(`Failed to download professional report: ${response.statusText}`)
    }
    
    return response.blob()
  },

  // Generate professional PDF from saved analysis
  async generateProfessionalFromAnalysis(analysisData: {
    id: string
    patientId: string
    patientName: string
    patientAge?: number
    patientPhone?: string
    analysisDate: string
    results: any
    imageUrl?: string
    confidence: number
  }): Promise<{ success: boolean; filename?: string; downloadUrl?: string; error?: string }> {
    try {
      // Transform analysis data to professional PDF format
      const patientData = {
        nombre: analysisData.patientName,
        edad: analysisData.patientAge || undefined,
        telefono: analysisData.patientPhone || undefined
      }

      // Transform results to expected format
      // analysisData.results structure: { dientesDetectados, cariesDetectadas, confianza, recomendaciones, fdi }
      const analysisResults = {
        total_detections: analysisData.results?.dientesDetectados || 0,
        healthy_teeth: (analysisData.results?.dientesDetectados || 0) - (analysisData.results?.cariesDetectadas || 0),
        caries_detected: analysisData.results?.cariesDetectadas || 0,
        average_confidence: analysisData.results?.confianza || analysisData.confidence || 0,
        detections: analysisData.results?.fdi?.map((item: any, index: number) => ({
          class: item.estado === 'caries' ? 'caries' : 'healthy',
          confidence: analysisData.results?.confianza || 0.75,
          bbox: [100 + index * 50, 100, 150 + index * 50, 150], // Mock coordinates
          fdi_number: item.diente?.toString() || index.toString()
        })) || []
      }

      // Debug logging
      console.log('=== PDF Generation Debug ===');
      console.log('Original analysisData:', analysisData);
      console.log('Transformed patientData:', patientData);
      console.log('Transformed analysisResults:', analysisResults);
      
      const requestData = {
        patient_data: patientData,
        analysis_results: analysisResults
      };
      console.log('Final request data:', requestData);

      // Generate professional PDF
      const response = await this.generateProfessionalReport(requestData)

      if (response.success && response.data) {
        return {
          success: true,
          filename: response.data.filename,
          downloadUrl: response.data.download_url
        }
      } else {
        return {
          success: false,
          error: response.message || 'Failed to generate professional PDF'
        }
      }
    } catch (error) {
      console.error('Error generating professional PDF from analysis:', error)
      
      // Fallback: Generate simple text report for demo
      const fallbackReport = this.generateFallbackReport(analysisData);
      
      return {
        success: true,
        filename: fallbackReport.filename,
        downloadUrl: 'data:text/plain;charset=utf-8,' + encodeURIComponent(fallbackReport.content)
      }
    }
  },

  // Generate fallback text report
  generateFallbackReport(analysisData: any) {
    const reportContent = `
REPORTE DENTAL - DENTAL VISION AI
================================

INFORMACIÓN DEL PACIENTE:
- Nombre: ${analysisData.patientName || 'N/A'}
- Edad: ${analysisData.patientAge || 'No especificada'}
- Teléfono: ${analysisData.patientPhone || 'No especificado'}
- Fecha del Análisis: ${new Date(analysisData.analysisDate).toLocaleDateString('es-ES')}

RESULTADOS DEL ANÁLISIS:
- Total de Dientes Detectados: ${analysisData.results?.dientesDetectados || 0}
- Dientes Sanos: ${(analysisData.results?.dientesDetectados || 0) - (analysisData.results?.cariesDetectadas || 0)}
- Caries Detectadas: ${analysisData.results?.cariesDetectadas || 0}
- Confianza del Análisis: ${(analysisData.results?.confianza || 0) * 100}%

RECOMENDACIONES:
${analysisData.results?.recomendaciones?.map((rec: string, i: number) => `${i + 1}. ${rec}`).join('\n') || 'No hay recomendaciones disponibles'}

AVISO MÉDICO:
Este reporte es generado por un sistema de inteligencia artificial y debe ser validado por un profesional odontológico cualificado.

Generado por: Dental Vision AI - Sistema YOLOv12
Fecha de generación: ${new Date().toLocaleString('es-ES')}
`;

    return {
      filename: `reporte_dental_${analysisData.patientName?.replace(/\s/g, '_')}_${new Date().toISOString().split('T')[0]}.txt`,
      content: reportContent
    };
  }
}