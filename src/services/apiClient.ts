import { API_CONFIG, DEFAULT_HEADERS, HUGGINGFACE_HEADERS } from '@/config/api'

class ApiClient {
  private baseURL: string
  private headers: Record<string, string>

  constructor(baseURL: string, headers: Record<string, string> = DEFAULT_HEADERS) {
    this.baseURL = baseURL
    this.headers = headers
  }

  private async request<T>(
    endpoint: string, 
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${this.baseURL}${endpoint}`
    
    const config: RequestInit = {
      headers: {
        ...this.headers,
        ...options.headers,
      },
      ...options,
    }

    try {
      const response = await fetch(url, config)
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }
      
      const data = await response.json()
      return data as T
    } catch (error) {
      console.error('API request failed:', error)
      throw error
    }
  }

  async get<T>(endpoint: string): Promise<T> {
    return this.request<T>(endpoint, { method: 'GET' })
  }

  async post<T>(endpoint: string, data?: any): Promise<T> {
    return this.request<T>(endpoint, {
      method: 'POST',
      body: data ? JSON.stringify(data) : undefined,
    })
  }

  async postFormData<T>(endpoint: string, formData: FormData): Promise<T> {
    const headers = { ...this.headers }
    delete headers['Content-Type'] // Let browser set boundary for FormData

    return this.request<T>(endpoint, {
      method: 'POST',
      headers,
      body: formData,
    })
  }

  async put<T>(endpoint: string, data?: any): Promise<T> {
    return this.request<T>(endpoint, {
      method: 'PUT',
      body: data ? JSON.stringify(data) : undefined,
    })
  }

  async delete<T>(endpoint: string): Promise<T> {
    return this.request<T>(endpoint, { method: 'DELETE' })
  }
}

// API clients
export const backendClient = new ApiClient(API_CONFIG.BACKEND_URL)
export const huggingFaceClient = new ApiClient(
  API_CONFIG.HUGGINGFACE_URL, 
  HUGGINGFACE_HEADERS
)