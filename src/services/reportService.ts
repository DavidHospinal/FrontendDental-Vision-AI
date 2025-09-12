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
  }
}