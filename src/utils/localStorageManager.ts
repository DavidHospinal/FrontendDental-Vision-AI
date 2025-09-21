/**
 * LocalStorage Manager - Gestión inteligente de almacenamiento local
 * Maneja automáticamente la limpieza de datos antiguos y optimiza el espacio
 */

export interface AnalysisData {
  id: string;
  patientId: string;
  patientName: string;
  patientAge?: number;
  patientPhone?: string;
  analysisDate: string;
  results: any;
  imageUrl?: string;
  confidence: number;
  analysisType: string;
  includeFDI: boolean;
}

export class LocalStorageManager {
  private static readonly MAX_ANALYSES = 50; // Máximo 50 análisis guardados
  private static readonly MAX_IMAGE_SIZE_KB = 200; // Máximo 200KB por imagen
  private static readonly STORAGE_KEY = 'savedAnalyses';

  /**
   * Calcula el tamaño aproximado de localStorage en MB
   */
  static getStorageSize(): number {
    let total = 0;
    for (let key in localStorage) {
      if (localStorage.hasOwnProperty(key)) {
        total += localStorage[key].length + key.length;
      }
    }
    return total / (1024 * 1024); // Convertir a MB
  }

  /**
   * Optimiza una imagen para reducir su tamaño
   */
  static async optimizeImage(imageDataUrl: string): Promise<string> {
    return new Promise((resolve) => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      const img = new Image();
      
      img.onload = () => {
        // Calcular dimensiones optimizadas (máximo 800px de ancho)
        const maxWidth = 800;
        const scale = Math.min(1, maxWidth / img.width);
        
        canvas.width = img.width * scale;
        canvas.height = img.height * scale;
        
        // Dibujar imagen redimensionada
        ctx?.drawImage(img, 0, 0, canvas.width, canvas.height);
        
        // Convertir a data URL con calidad reducida
        const optimizedDataUrl = canvas.toDataURL('image/jpeg', 0.7);
        
        // Verificar si el tamaño es aceptable
        const sizeKB = (optimizedDataUrl.length * 3) / 4 / 1024;
        
        if (sizeKB > this.MAX_IMAGE_SIZE_KB) {
          // Si aún es muy grande, reducir más la calidad
          const veryCompressed = canvas.toDataURL('image/jpeg', 0.4);
          resolve(veryCompressed);
        } else {
          resolve(optimizedDataUrl);
        }
      };
      
      img.src = imageDataUrl;
    });
  }

  /**
   * Limpia automáticamente análisis antiguos para hacer espacio
   */
  static cleanupOldAnalyses(): void {
    try {
      const analyses = this.getAnalyses();
      
      if (analyses.length <= this.MAX_ANALYSES) {
        return; // No necesita limpieza
      }

      // Ordenar por fecha (más recientes primero)
      analyses.sort((a, b) => new Date(b.analysisDate).getTime() - new Date(a.analysisDate).getTime());
      
      // Mantener solo los más recientes
      const recentAnalyses = analyses.slice(0, this.MAX_ANALYSES);
      
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(recentAnalyses));
      
      console.log(`🧹 Limpieza automática: eliminados ${analyses.length - recentAnalyses.length} análisis antiguos`);
    } catch (error) {
      console.error('Error during cleanup:', error);
    }
  }

  /**
   * Limpia todo el localStorage de análisis si está muy lleno
   */
  static emergencyCleanup(): void {
    try {
      const analyses = this.getAnalyses();
      
      // Mantener solo los 10 más recientes en caso de emergencia
      analyses.sort((a, b) => new Date(b.analysisDate).getTime() - new Date(a.analysisDate).getTime());
      const criticalAnalyses = analyses.slice(0, 10);
      
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(criticalAnalyses));
      
      console.log(`🚨 Limpieza de emergencia: solo se mantuvieron ${criticalAnalyses.length} análisis más recientes`);
    } catch (error) {
      console.error('Error during emergency cleanup:', error);
      // Como último recurso, limpiar completamente
      localStorage.removeItem(this.STORAGE_KEY);
    }
  }

  /**
   * Obtiene todos los análisis guardados
   */
  static getAnalyses(): AnalysisData[] {
    try {
      const data = localStorage.getItem(this.STORAGE_KEY);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('Error reading analyses from localStorage:', error);
      return [];
    }
  }

  /**
   * Guarda un análisis de manera segura con gestión automática de espacio
   */
  static async saveAnalysis(analysis: AnalysisData): Promise<boolean> {
    try {
      // Optimizar imagen si está presente
      if (analysis.imageUrl && analysis.imageUrl.startsWith('data:')) {
        analysis.imageUrl = await this.optimizeImage(analysis.imageUrl);
      }

      // Obtener análisis existentes
      const existingAnalyses = this.getAnalyses();
      
      // Agregar nuevo análisis
      existingAnalyses.push(analysis);
      
      // Intentar guardar
      try {
        localStorage.setItem(this.STORAGE_KEY, JSON.stringify(existingAnalyses));
        
        // Verificar si se guardó correctamente
        const verification = localStorage.getItem(this.STORAGE_KEY);
        if (!verification) {
          throw new Error('Failed to verify save');
        }
        
        console.log(`✅ Análisis guardado exitosamente. Total: ${existingAnalyses.length}`);
        return true;
        
      } catch (quotaError) {
        console.warn('💾 Cuota de localStorage excedida, iniciando limpieza automática...');
        
        // Intentar limpieza normal
        this.cleanupOldAnalyses();
        
        try {
          const cleanedAnalyses = this.getAnalyses();
          cleanedAnalyses.push(analysis);
          localStorage.setItem(this.STORAGE_KEY, JSON.stringify(cleanedAnalyses));
          
          console.log(`✅ Análisis guardado después de limpieza. Total: ${cleanedAnalyses.length}`);
          return true;
          
        } catch (stillFull) {
          console.warn('🚨 Iniciando limpieza de emergencia...');
          
          // Limpieza de emergencia
          this.emergencyCleanup();
          
          try {
            const emergencyAnalyses = this.getAnalyses();
            emergencyAnalyses.push(analysis);
            localStorage.setItem(this.STORAGE_KEY, JSON.stringify(emergencyAnalyses));
            
            console.log(`✅ Análisis guardado después de limpieza de emergencia. Total: ${emergencyAnalyses.length}`);
            return true;
            
          } catch (finalError) {
            console.error('❌ No se pudo guardar el análisis incluso después de limpieza completa:', finalError);
            return false;
          }
        }
      }
      
    } catch (error) {
      console.error('Error saving analysis:', error);
      return false;
    }
  }

  /**
   * Obtiene estadísticas de almacenamiento
   */
  static getStorageStats(): {
    totalAnalyses: number;
    storageSize: number;
    oldestAnalysis?: string;
    newestAnalysis?: string;
  } {
    const analyses = this.getAnalyses();
    const storageSize = this.getStorageSize();
    
    let oldestAnalysis: string | undefined;
    let newestAnalysis: string | undefined;
    
    if (analyses.length > 0) {
      const sorted = [...analyses].sort((a, b) => 
        new Date(a.analysisDate).getTime() - new Date(b.analysisDate).getTime()
      );
      oldestAnalysis = sorted[0].analysisDate;
      newestAnalysis = sorted[sorted.length - 1].analysisDate;
    }
    
    return {
      totalAnalyses: analyses.length,
      storageSize,
      oldestAnalysis,
      newestAnalysis
    };
  }

  /**
   * Limpia manualmente análisis por fecha
   */
  static cleanupByDate(daysToKeep: number): number {
    try {
      const analyses = this.getAnalyses();
      const cutoffDate = new Date();
      cutoffDate.setDate(cutoffDate.getDate() - daysToKeep);
      
      const filteredAnalyses = analyses.filter(analysis => 
        new Date(analysis.analysisDate) >= cutoffDate
      );
      
      const removedCount = analyses.length - filteredAnalyses.length;
      
      if (removedCount > 0) {
        localStorage.setItem(this.STORAGE_KEY, JSON.stringify(filteredAnalyses));
        console.log(`🗑️ Eliminados ${removedCount} análisis anteriores a ${daysToKeep} días`);
      }
      
      return removedCount;
    } catch (error) {
      console.error('Error cleaning up by date:', error);
      return 0;
    }
  }
}