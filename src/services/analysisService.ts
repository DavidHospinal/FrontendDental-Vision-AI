import { huggingFaceClient, backendClient } from './apiClient'
import { API_CONFIG } from '@/config/api'
import type { DentalAnalysis, ApiResponse } from '@/types/api'

export const analysisService = {
  // Analyze dental image using HuggingFace model
  async analyzeImage(
    imageFile: File, 
    confidence = 0.3, 
    patientId?: string
  ): Promise<ApiResponse<DentalAnalysis>> {
    const formData = new FormData()
    formData.append('image', imageFile)
    formData.append('confidence', confidence.toString())
    
    if (patientId) {
      formData.append('patient_id', patientId)
    }

    return huggingFaceClient.postFormData<ApiResponse<DentalAnalysis>>(
      API_CONFIG.ENDPOINTS.ANALYSIS, 
      formData
    )
  },

  // Get analysis by ID
  async getAnalysis(id: string): Promise<ApiResponse<DentalAnalysis>> {
    const endpoint = `${API_CONFIG.ENDPOINTS.ANALYSIS}/${id}`
    return backendClient.get<ApiResponse<DentalAnalysis>>(endpoint)
  },

  // Get analyses for specific patient
  async getPatientAnalyses(patientId: string): Promise<ApiResponse<DentalAnalysis[]>> {
    const endpoint = `${API_CONFIG.ENDPOINTS.ANALYSIS}/patient/${patientId}`
    return backendClient.get<ApiResponse<DentalAnalysis[]>>(endpoint)
  },

  // Get analysis details with full information
  async getAnalysisDetails(id: string): Promise<ApiResponse<DentalAnalysis>> {
    const endpoint = `${API_CONFIG.ENDPOINTS.ANALYSIS}/${id}/details`
    return backendClient.get<ApiResponse<DentalAnalysis>>(endpoint)
  },

  // Update analysis with medical notes
  async updateAnalysis(id: string, notes: string): Promise<ApiResponse<DentalAnalysis>> {
    const endpoint = `${API_CONFIG.ENDPOINTS.ANALYSIS}/${id}/update`
    return backendClient.put<ApiResponse<DentalAnalysis>>(endpoint, { notes })
  },

  // Batch analysis for multiple images
  async batchAnalyze(
    images: File[], 
    confidence = 0.3, 
    patientId?: string
  ): Promise<ApiResponse<DentalAnalysis[]>> {
    const formData = new FormData()
    
    images.forEach((image, index) => {
      formData.append(`images[${index}]`, image)
    })
    
    formData.append('confidence', confidence.toString())
    
    if (patientId) {
      formData.append('patient_id', patientId)
    }

    const endpoint = `${API_CONFIG.ENDPOINTS.ANALYSIS}/batch`
    return huggingFaceClient.postFormData<ApiResponse<DentalAnalysis[]>>(
      endpoint, 
      formData
    )
  }
}