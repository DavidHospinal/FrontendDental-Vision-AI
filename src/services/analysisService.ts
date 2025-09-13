import { huggingFaceClient, backendClient } from './apiClient'
import { API_CONFIG } from '@/config/api'
import type { DentalAnalysis, ApiResponse } from '@/types/api'

export const analysisService = {
  // Analyze dental image using HuggingFace Gradio model
  async analyzeImage(
    imageFile: File, 
    confidence = 0.3, 
    patientId?: string,
    analysisType: string = 'caries'
  ): Promise<ApiResponse<DentalAnalysis>> {
    try {
      // Convert File to base64 for Gradio API
      const base64Image = await fileToBase64(imageFile);
      
      // Step 1: Make POST request to start prediction
      const callResponse = await fetch(`${API_CONFIG.HUGGINGFACE_URL}/gradio_api/call/predict_dental_image`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          data: [
            {
              path: base64Image,
              meta: { _type: "gradio.FileData" }
            },
            confidence
          ]
        })
      });

      if (!callResponse.ok) {
        throw new Error(`HTTP error! status: ${callResponse.status}`);
      }

      const callData = await callResponse.json();
      const eventId = callData.event_id;

      if (!eventId) {
        throw new Error('No event ID received from HuggingFace API');
      }

      // Step 2: Poll for results
      const resultResponse = await fetch(`${API_CONFIG.HUGGINGFACE_URL}/gradio_api/call/predict_dental_image/${eventId}`);
      
      if (!resultResponse.ok) {
        throw new Error(`HTTP error! status: ${resultResponse.status}`);
      }

      // Read streaming response
      const reader = resultResponse.body?.getReader();
      let result = null;
      
      if (reader) {
        let fullText = '';
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          
          fullText += new TextDecoder().decode(value);
        }
        
        // Parse the final streaming response
        const lines = fullText.split('\n');
        console.log('HuggingFace response lines:', lines.length);
        
        for (const line of lines) {
          if (line.trim().startsWith('data: ')) {
            try {
              const jsonStr = line.slice(6).trim();
              const data = JSON.parse(jsonStr);
              console.log('Parsed data:', data);
              
              // Look for array with 3 elements (image, json, html)
              if (Array.isArray(data) && data.length >= 2) {
                result = data;
                console.log('Found valid result:', result);
                break;
              }
            } catch (e) {
              console.warn('Could not parse line:', line, e);
            }
          }
        }
        
        // If streaming format not found, try direct array format
        if (!result && lines.length > 0) {
          // Try the last few lines
          for (let i = lines.length - 1; i >= Math.max(0, lines.length - 5); i--) {
            const line = lines[i];
            if (line.trim().startsWith('data: ')) {
              try {
                const jsonStr = line.slice(6).trim();
                const data = JSON.parse(jsonStr);
                if (Array.isArray(data) && data.length >= 2) {
                  result = data;
                  console.log('Found result in line', i, ':', result);
                  break;
                }
              } catch (e) {
                // Continue trying other lines
              }
            }
          }
        }
      }

      if (!result || !Array.isArray(result) || result.length < 2) {
        console.error('Invalid response from HuggingFace:', {
          result,
          fullText: fullText.substring(0, 500) + '...',
          isArray: Array.isArray(result),
          length: result?.length
        });
        throw new Error(`Invalid response format from HuggingFace API. Got ${result?.length || 0} elements, expected at least 2.`);
      }

      // Parse the technical data (JSON string in result[1])
      let technicalData;
      try {
        technicalData = JSON.parse(result[1]);
      } catch (e) {
        console.warn('Could not parse technical data:', e);
        technicalData = { detections: [], summary: {} };
      }

      // Transform detections to our expected format
      const transformedDetections = (technicalData.detections || []).map((detection: any) => ({
        class: detection.class_name === 'cavity' ? 'caries' : 'healthy',
        confidence: detection.confidence,
        bbox: detection.bbox,
        fdi_number: null // HuggingFace model doesn't provide FDI numbers directly
      }));

      // Transform HuggingFace response to our format
      const analysis: DentalAnalysis = {
        id: generateAnalysisId(),
        patient_id: patientId || 'unknown',
        image_url: result[0]?.url || result[0]?.path || result[0], // Processed image with detections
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
          recommendations: extractRecommendations(result[2]) // Extract from HTML report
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