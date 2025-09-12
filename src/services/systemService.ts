import { backendClient } from './apiClient'
import { API_CONFIG } from '@/config/api'
import type { SystemStatistics, ApiResponse } from '@/types/api'

export const systemService = {
  // Get system health status
  async getHealthCheck(): Promise<{ status: string; timestamp: string }> {
    const response = await fetch(`${API_CONFIG.BACKEND_URL}/health`)
    return response.json()
  },

  // Get comprehensive system statistics
  async getSystemStatistics(): Promise<ApiResponse<SystemStatistics>> {
    return backendClient.get<ApiResponse<SystemStatistics>>(
      API_CONFIG.ENDPOINTS.SYSTEM_STATS
    )
  },

  // Get system information
  async getSystemInfo(): Promise<ApiResponse<{
    version: string
    uptime: string
    model_status: string
    database_status: string
  }>> {
    const endpoint = '/api/v1/system/info'
    return backendClient.get<ApiResponse<any>>(endpoint)
  },

  // Load demo data (development only)
  async loadDemoData(patientCount = 20): Promise<ApiResponse<{
    patients_created: number
    analyses_created: number
    appointments_created: number
  }>> {
    const endpoint = '/api/v1/system/seed-demo-data'
    return backendClient.post<ApiResponse<any>>(endpoint, { 
      patient_count: patientCount 
    })
  },

  // Reset database (development only)
  async resetDatabase(): Promise<ApiResponse<{
    message: string
    tables_reset: string[]
  }>> {
    const endpoint = '/api/v1/system/reset-database'
    return backendClient.post<ApiResponse<any>>(endpoint)
  }
}