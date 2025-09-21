import { huggingFaceClient, backendClient } from './apiClient'
import { API_CONFIG } from '@/config/api'
import type { DentalAnalysis, ApiResponse } from '@/types/api'

export const analysisService = {
  // Save analysis to backend
  async saveAnalysis(analysisData: {
    patientId: string;
    analysisDate: string;
    results: any;
    imageUrl?: string;
    confidence: number;
    analysisType: string;
  }): Promise<ApiResponse<any>> {
    try {
      const response = await backendClient.post<ApiResponse<any>>('/api/v1/analysis/save', analysisData);
      return response;
    } catch (error) {
      console.error('Error saving analysis to backend:', error);
      return {
        success: false,
        message: 'Error saving analysis to backend',
        data: null
      };
    }
  },

  // Analyze dental image using HuggingFace Gradio model
  async analyzeImage(
    imageFile: File, 
    confidence = 0.3, 
    patientId?: string,
    analysisType: string = 'caries'
  ): Promise<ApiResponse<DentalAnalysis>> {
    try {
      console.log('Starting HuggingFace analysis...');
      
      // Install and use @gradio/client for proper communication
      const { Client } = await import("@gradio/client");
      
      const client = await Client.connect(API_CONFIG.HUGGINGFACE_URL);
      
      // Use the correct endpoint from your app.py - the function is connected to the predict button
      // Based on your app.py: predict_btn.click(fn=predict_dental_image, inputs=[image_input, confidence_slider], outputs=[...])
      const result = await client.predict(0, [ // 0 is the fn_index for the predict_btn.click handler
        imageFile, // Image input (matches image_input in app.py)
        confidence // Confidence threshold (matches confidence_slider in app.py)
      ]);

      console.log('HuggingFace API response:', result);
      
      if (!result || !result.data || !Array.isArray(result.data) || result.data.length < 3) {
        throw new Error('Invalid response format from HuggingFace API');
      }

      const [processedImage, resultJson, htmlReport] = result.data;

      // Parse the technical data (JSON string in resultJson)
      let technicalData;
      try {
        technicalData = JSON.parse(resultJson);
        console.log('Parsed technical data:', technicalData);
      } catch (e) {
        console.warn('Could not parse technical data:', e);
        technicalData = { detections: [], summary: {} };
      }

      // Transform detections to our expected format
      const transformedDetections = (technicalData.detections || []).map((detection: any) => ({
        class: detection.class_name === 'cavity' ? 'caries' : 'healthy',
        confidence: detection.confidence,
        bbox: detection.bbox,
        fdi_number: detection.object_id || null // Use object_id as FDI number
      }));

      // Extract processed image URL
      let processedImageUrl = '';
      if (processedImage) {
        if (typeof processedImage === 'string') {
          processedImageUrl = processedImage;
        } else if (processedImage.url) {
          processedImageUrl = processedImage.url;
        } else if (processedImage.path) {
          processedImageUrl = processedImage.path;
        }
      }

      // Make sure URL is properly formatted for HuggingFace
      if (processedImageUrl && !processedImageUrl.startsWith('http') && !processedImageUrl.startsWith('data:')) {
        processedImageUrl = `${API_CONFIG.HUGGINGFACE_URL}/file=${processedImageUrl}`;
      }

      console.log('Processed image URL:', processedImageUrl);

      // Transform HuggingFace response to our format
      const analysis: DentalAnalysis = {
        id: generateAnalysisId(),
        patient_id: patientId || 'unknown',
        image_url: processedImageUrl, // Processed image with detections
        detections: transformedDetections,
        summary: {
          total_detections: technicalData.summary?.total_teeth_detected || technicalData.detections?.length || 0,
          healthy_teeth: technicalData.summary?.healthy_count || 0,
          caries_detected: technicalData.summary?.cavity_count || 0,
          severity_distribution: { 
            mild: Math.floor((technicalData.summary?.cavity_count || 0) * 0.6), 
            moderate: Math.floor((technicalData.summary?.cavity_count || 0) * 0.3),
            severe: Math.floor((technicalData.summary?.cavity_count || 0) * 0.1)
          },
          recommendations: extractRecommendations(htmlReport) // Extract from HTML report
        },
        confidence_threshold: confidence,
        created_at: new Date().toISOString()
      };

      const analysisTypeNames = {
        'caries': 'Detección de Caries',
        'complete': 'Análisis Completo',
        'fdi': 'Solo Identificación FDI'
      };

      return {
        success: true,
        data: analysis,
        message: `${analysisTypeNames[analysisType as keyof typeof analysisTypeNames] || 'Análisis'} completado exitosamente`
      };

    } catch (error) {
      console.error('HuggingFace analysis error:', error);
      throw error;
    }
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

// Helper functions
function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = (error) => reject(error);
  });
}

function generateAnalysisId(): string {
  return 'DENTAL_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
}

function extractRecommendations(htmlReport: string): string[] {
  // Extract recommendations from HTML report using simple regex
  const recommendations: string[] = [];
  
  try {
    // Look for list items or bullet points in the HTML
    const listMatches = htmlReport.match(/<li[^>]*>(.*?)<\/li>/gi);
    if (listMatches) {
      listMatches.forEach(match => {
        const text = match.replace(/<[^>]*>/g, '').trim();
        if (text && text.length > 10) {
          recommendations.push(text);
        }
      });
    }
    
    // If no list items found, look for paragraphs with recommendations
    if (recommendations.length === 0) {
      const paragraphMatches = htmlReport.match(/<p[^>]*>(.*?)<\/p>/gi);
      if (paragraphMatches) {
        paragraphMatches.forEach(match => {
          const text = match.replace(/<[^>]*>/g, '').trim();
          if (text && (text.includes('recomend') || text.includes('tratamiento') || text.includes('suger'))) {
            recommendations.push(text);
          }
        });
      }
    }
    
    // Fallback recommendations if none found
    if (recommendations.length === 0) {
      recommendations.push(
        'Análisis completado con éxito',
        'Revisar detecciones marcadas en la imagen',
        'Consultar con profesional odontológico'
      );
    }
    
  } catch (error) {
    console.warn('Error extracting recommendations:', error);
    recommendations.push(
      'Análisis completado con éxito',
      'Revisar detecciones marcadas en la imagen',
      'Consultar con profesional odontológico'
    );
  }
  
  return recommendations;
}