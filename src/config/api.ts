export const API_CONFIG = {
  BACKEND_URL: 'https://backenddental-vision-ai.onrender.com',
  HUGGINGFACE_URL: 'https://davidhosp-dental-vision-yolo12.hf.space',
  HUGGINGFACE_TOKEN: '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',
  
  ENDPOINTS: {
    // Backend Render endpoints
    PATIENTS: '/api/v1/patients',
    APPOINTMENTS: '/api/v1/patients/{id}/appointments',
    REPORTS: '/api/v1/reports',
    SYSTEM_STATS: '/api/v1/system/statistics',
    
    // HuggingFace model endpoint
    ANALYSIS: '/api/v1/analysis',
  }
} as const

export const DEFAULT_HEADERS = {
  'Content-Type': 'application/json',
}

export const HUGGINGFACE_HEADERS = {
  'Authorization': `Bearer ${API_CONFIG.HUGGINGFACE_TOKEN}`,
  'Content-Type': 'application/json',
}