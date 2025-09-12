export interface Patient {
  id: string
  name: string
  age: number
  gender: 'M' | 'F'
  email: string
  phone: string
  created_at: string
  updated_at: string
}

export interface CreatePatientRequest {
  name: string
  age: number
  gender: 'M' | 'F'
  email: string
  phone: string
}

export interface Appointment {
  id: string
  patient_id: string
  date: string
  time: string
  status: 'scheduled' | 'completed' | 'cancelled'
  notes?: string
  created_at: string
}

export interface DentalAnalysis {
  id: string
  patient_id?: string
  image_path: string
  confidence_threshold: number
  detections: Detection[]
  summary: AnalysisSummary
  created_at: string
}

export interface Detection {
  class: string
  confidence: number
  bbox: [number, number, number, number]
  fdi_number?: string
}

export interface AnalysisSummary {
  total_detections: number
  healthy_teeth: number
  caries_detected: number
  severity_distribution: {
    mild: number
    moderate: number
    severe: number
  }
  recommendations: string[]
}

export interface Report {
  id: string
  patient_id: string
  report_type: 'individual' | 'comparative' | 'summary'
  file_path: string
  metadata: ReportMetadata
  created_at: string
}

export interface ReportMetadata {
  include_images: boolean
  include_recommendations: boolean
  analysis_count: number
  date_range: {
    start: string
    end: string
  }
}

export interface SystemStatistics {
  patients: {
    total: number
    new_this_month: number
  }
  analyses: {
    total: number
    this_month: number
  }
  appointments: {
    scheduled: number
    completed: number
  }
  reports: {
    generated: number
    this_month: number
  }
}

export interface ApiResponse<T> {
  success: boolean
  data?: T
  message?: string
  error?: string
}