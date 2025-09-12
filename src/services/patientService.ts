import { backendClient } from './apiClient'
import { API_CONFIG } from '@/config/api'
import type { 
  Patient, 
  CreatePatientRequest, 
  Appointment, 
  ApiResponse 
} from '@/types/api'

export const patientService = {
  // Get all patients with pagination
  async getPatients(page = 1, limit = 10): Promise<ApiResponse<Patient[]>> {
    const endpoint = `${API_CONFIG.ENDPOINTS.PATIENTS}?page=${page}&limit=${limit}`
    return backendClient.get<ApiResponse<Patient[]>>(endpoint)
  },

  // Get specific patient
  async getPatient(id: string): Promise<ApiResponse<Patient>> {
    const endpoint = `${API_CONFIG.ENDPOINTS.PATIENTS}/${id}`
    return backendClient.get<ApiResponse<Patient>>(endpoint)
  },

  // Create new patient
  async createPatient(patient: CreatePatientRequest): Promise<ApiResponse<Patient>> {
    return backendClient.post<ApiResponse<Patient>>(
      API_CONFIG.ENDPOINTS.PATIENTS, 
      patient
    )
  },

  // Update patient
  async updatePatient(id: string, patient: Partial<Patient>): Promise<ApiResponse<Patient>> {
    const endpoint = `${API_CONFIG.ENDPOINTS.PATIENTS}/${id}`
    return backendClient.put<ApiResponse<Patient>>(endpoint, patient)
  },

  // Delete patient
  async deletePatient(id: string): Promise<ApiResponse<void>> {
    const endpoint = `${API_CONFIG.ENDPOINTS.PATIENTS}/${id}`
    return backendClient.delete<ApiResponse<void>>(endpoint)
  },

  // Search patients
  async searchPatients(query: string): Promise<ApiResponse<Patient[]>> {
    const endpoint = `${API_CONFIG.ENDPOINTS.PATIENTS}/search`
    return backendClient.post<ApiResponse<Patient[]>>(endpoint, { query })
  },

  // Get patient appointments
  async getPatientAppointments(patientId: string): Promise<ApiResponse<Appointment[]>> {
    const endpoint = API_CONFIG.ENDPOINTS.APPOINTMENTS.replace('{id}', patientId)
    return backendClient.get<ApiResponse<Appointment[]>>(endpoint)
  },

  // Create appointment for patient
  async createAppointment(patientId: string, appointment: {
    date: string
    time: string
    notes?: string
  }): Promise<ApiResponse<Appointment>> {
    const endpoint = API_CONFIG.ENDPOINTS.APPOINTMENTS.replace('{id}', patientId)
    return backendClient.post<ApiResponse<Appointment>>(endpoint, appointment)
  }
}