import { useState, useRef, useEffect, useCallback } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Label } from '../ui/label';
import { Combobox } from '../ui/combobox';
import { Slider } from '../ui/slider';
import { Checkbox } from '../ui/checkbox';
import { Upload, Image as ImageIcon, Settings, Play, User, Calendar, Activity, AlertCircle, ZoomIn, ZoomOut, X, Download, Plus } from 'lucide-react';
import { mockPatients, mockAnalyses } from '../../lib/mock-data';
import { Badge } from '../ui/badge';
import { Alert, AlertDescription } from '../ui/alert';
import { analysisService } from '../../services/analysisService';
import { patientService } from '../../services/patientService';
import { reportService } from '../../services/reportService';
import { LocalStorageManager } from '../../utils/localStorageManager';
import { useCurrentPatient } from '../../contexts/CurrentPatientContext';
import type { Patient } from '../../types';
import type { ComboboxOption } from '../ui/combobox';

export function NewAnalysis() {
  const { setCurrentPatient } = useCurrentPatient();
  const [selectedPatient, setSelectedPatient] = useState('');
  const [confidence, setConfidence] = useState([25]);
  const [analysisType, setAnalysisType] = useState('caries');
  const [includeFDI, setIncludeFDI] = useState(true);
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<any>(null);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [imageInfo, setImageInfo] = useState<{width: number, height: number, size: number, format: string} | null>(null);
  const [processedImageUrl, setProcessedImageUrl] = useState<string | null>(null);
  const [imageZoom, setImageZoom] = useState(false);
  const [showPDFPreview, setShowPDFPreview] = useState(false);
  const [recentAnalyses, setRecentAnalyses] = useState<any[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Error boundary para capturar errores de localStorage
  useEffect(() => {
    const handleError = (event: ErrorEvent) => {
      if (event.error && event.error.name === 'QuotaExceededError') {
        setError('⚠️ Almacenamiento local lleno. Haga clic en el botón para limpiar y continuar.');
      }
    };

    window.addEventListener('error', handleError);
    return () => window.removeEventListener('error', handleError);
  }, []);

  useEffect(() => {
    console.log('🚀 NewAnalysis component mounted - loading initial data');
    loadPatients();
    loadRecentAnalyses();
    loadCurrentAnalysisState();
  }, []); // Empty dependency array to run only once

  // Guardar estado del análisis actual
  const saveCurrentAnalysisState = () => {
    try {
      const currentState = {
        selectedPatient,
        confidence,
        analysisType,
        includeFDI,
        uploadedImage: uploadedImage && uploadedImage.length > 50000 ? null : uploadedImage, // Limitar imagen si es muy grande
        analysisResult,
        imageInfo,
        processedImageUrl: processedImageUrl && processedImageUrl.length > 50000 ? null : processedImageUrl, // Limitar imagen procesada
        timestamp: Date.now()
      };
      
      console.log('💾 Saving analysis state (optimized):', {
        ...currentState,
        uploadedImage: currentState.uploadedImage ? 'Image data present' : null,
        processedImageUrl: currentState.processedImageUrl ? 'Processed image present' : null
      });
      
      localStorage.setItem('currentAnalysisState', JSON.stringify(currentState));
      console.log('✅ Analysis state saved to localStorage');
      
    } catch (error) {
      console.warn('❌ Error saving analysis state - localStorage full, cleaning up:', error);
      
      // Limpiar localStorage y reintentar
      LocalStorageManager.emergencyCleanup();
      
      try {
        const minimalState = {
          selectedPatient,
          confidence,
          analysisType,
          includeFDI,
          timestamp: Date.now()
        };
        localStorage.setItem('currentAnalysisState', JSON.stringify(minimalState));
        console.log('✅ Minimal analysis state saved after cleanup');
      } catch (finalError) {
        console.error('❌ Cannot save even minimal state:', finalError);
      }
    }
  };

  // Cargar estado del análisis al volver al módulo
  const loadCurrentAnalysisState = () => {
    try {
      const savedState = localStorage.getItem('currentAnalysisState');
      if (savedState) {
        const state = JSON.parse(savedState);
        // Solo cargar si el estado es reciente (menos de 2 horas)
        const twoHours = 2 * 60 * 60 * 1000;
        if (Date.now() - state.timestamp < twoHours) {
          console.log('🔄 Recuperando estado del análisis:', state);
          
          if (state.selectedPatient) setSelectedPatient(state.selectedPatient);
          if (state.confidence) setConfidence(state.confidence);
          if (state.analysisType) setAnalysisType(state.analysisType);
          if (state.includeFDI !== undefined) setIncludeFDI(state.includeFDI);
          if (state.uploadedImage) setUploadedImage(state.uploadedImage);
          if (state.analysisResult) setAnalysisResult(state.analysisResult);
          if (state.imageInfo) setImageInfo(state.imageInfo);
          if (state.processedImageUrl) setProcessedImageUrl(state.processedImageUrl);
          
          console.log('✅ Estado del análisis restaurado correctamente');
        } else {
          console.log('⏰ Estado del análisis expirado, limpiando...');
          clearCurrentAnalysisState();
        }
      }
    } catch (error) {
      console.error('Error loading analysis state:', error);
      clearCurrentAnalysisState();
    }
  };

  // Limpiar estado al guardar un nuevo análisis
  const clearCurrentAnalysisState = () => {
    localStorage.removeItem('currentAnalysisState');
  };

  // Función para iniciar un nuevo análisis (limpiar todo)
  const handleNewAnalysis = () => {
    if (selectedPatient || uploadedImage || analysisResult) {
      if (!confirm('¿Estás seguro de que deseas iniciar un nuevo análisis?\n\nSe perderán todos los datos del análisis actual.')) {
        return;
      }
    }
    
    // Limpiar todos los estados
    setSelectedPatient('');
    setConfidence([25]);
    setAnalysisType('caries');
    setIncludeFDI(true);
    setUploadedImage(null);
    setUploadedFile(null);
    setAnalysisResult(null);
    setError(null);
    setImageInfo(null);
    setProcessedImageUrl(null);
    setImageZoom(false);
    setShowPDFPreview(false);
    
    // Limpiar estado persistido
    clearCurrentAnalysisState();
    
    // Limpiar paciente actual del sidebar
    setCurrentPatient(null);
    
    // Reset file input
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    
    console.log('🆕 Nuevo análisis iniciado - todos los datos limpiados');
  };

  // Actualizar paciente actual en el sidebar cuando se seleccione
  useEffect(() => {
    if (selectedPatient && patients.length > 0) {
      const patient = patients.find(p => p.id === selectedPatient);
      if (patient) {
        console.log('👤 Updating current patient in sidebar:', patient);
        setCurrentPatient(patient);
      }
    }
  }, [selectedPatient, patients, setCurrentPatient]);

  // Debounced save function para evitar loops infinitos
  const debouncedSave = useCallback(
    (() => {
      let timeoutId: NodeJS.Timeout;
      return () => {
        clearTimeout(timeoutId);
        timeoutId = setTimeout(() => {
          if (selectedPatient || uploadedImage || analysisResult) {
            console.log('💾 Guardando estado del análisis (debounced):', {
              selectedPatient,
              hasImage: !!uploadedImage,
              hasResult: !!analysisResult
            });
            saveCurrentAnalysisState();
          }
        }, 1000); // Esperar 1 segundo antes de guardar
      };
    })(),
    [selectedPatient, uploadedImage, analysisResult]
  );

  // Guardar estado automáticamente cuando cambien datos importantes
  useEffect(() => {
    debouncedSave();
  }, [selectedPatient, confidence, analysisType, includeFDI, uploadedImage, analysisResult, processedImageUrl, debouncedSave]);

  const loadRecentAnalyses = () => {
    try {
      const savedAnalyses = LocalStorageManager.getAnalyses();
      setRecentAnalyses(savedAnalyses.slice(-3).reverse()); // Últimos 3, más recientes primero
    } catch (error) {
      console.error('Error loading recent analyses:', error);
      setRecentAnalyses([]);
    }
  };

  const loadPatients = async () => {
    // Filtrar solo pacientes con citas confirmadas (estado "por realizar")
    const { mockAppointments } = await import('../../lib/mock-data');
    const confirmedAppointments = mockAppointments.filter(apt => apt.estado === 'por realizar');
    const confirmedPatientIds = confirmedAppointments.map(apt => apt.pacienteId);
    
    // Cargar pacientes filtrados
    const filteredPatients = mockPatients.filter(patient => 
      confirmedPatientIds.includes(patient.id)
    );
    
    setPatients(filteredPatients);
    
    try {
      const response = await patientService.getPatients(1, 100);
      if (response.success && response.data?.patients) {
        const mappedPatients = response.data.patients.map((patient: any) => ({
          id: patient.id,
          nombre: patient.name || patient.nombre || 'Sin nombre',
          edad: patient.age || patient.edad || 0,
          telefono: patient.phone || patient.telefono || 'Sin teléfono',
          genero: patient.gender || patient.genero || 'M',
          estado: 'activo',
          ultimaCita: patient.created_at || new Date().toISOString()
        }));
        
        // Filtrar solo pacientes con citas confirmadas del backend también
        const filteredBackendPatients = mappedPatients.filter(patient => 
          confirmedPatientIds.includes(patient.id)
        );
        
        if (filteredBackendPatients.length > 0) {
          setPatients(filteredBackendPatients);
        }
      }
    } catch (err) {
      console.error('Error loading patients from API, using filtered mock data:', err);
      // filteredPatients ya están cargados arriba
    }
  };

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      // Reset states when uploading new image
      setAnalysisResult(null);
      setProcessedImageUrl(null);
      setError(null);
      
      setUploadedFile(file);
      const reader = new FileReader();
      reader.onload = (e) => {
        setUploadedImage(e.target?.result as string);
        
        // Get image info
        const img = new Image();
        img.onload = () => {
          setImageInfo({
            width: img.width,
            height: img.height,
            size: file.size,
            format: file.type.split('/')[1].toUpperCase()
          });
        };
        img.src = e.target?.result as string;
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file) {
      // Reset states when dropping new image
      setAnalysisResult(null);
      setProcessedImageUrl(null);
      setError(null);
      
      setUploadedFile(file);
      const reader = new FileReader();
      reader.onload = (e) => {
        setUploadedImage(e.target?.result as string);
        
        // Get image info
        const img = new Image();
        img.onload = () => {
          setImageInfo({
            width: img.width,
            height: img.height,
            size: file.size,
            format: file.type.split('/')[1].toUpperCase()
          });
        };
        img.src = e.target?.result as string;
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAnalysis = async () => {
    if (!uploadedFile) return;

    setIsAnalyzing(true);
    setError(null);

    try {
      // Use real analysis service with analysis type
      const response = await analysisService.analyzeImage(
        uploadedFile, 
        confidence[0] / 100, // Convert percentage to decimal
        selectedPatient || undefined,
        analysisType
      );

      if (response.success && response.data) {
        // Transform API response to component format
        const result = response.data;
        
        // Set the processed image URL for preview
        setProcessedImageUrl(result.image_url || null);
        
        // Calculate average confidence from all detections
        const avgConfidence = result.detections && result.detections.length > 0 
          ? Math.round((result.detections.reduce((sum: number, det: any) => sum + det.confidence, 0) / result.detections.length) * 100)
          : confidence[0];

        setAnalysisResult({
          dientesDetectados: result.summary?.total_detections || 0,
          cariesDetectadas: result.summary?.caries_detected || 0,
          confianza: avgConfidence,
          recomendaciones: result.summary?.recommendations || [
            'Análisis completado exitosamente',
            'Revisar detecciones identificadas',
            'Consultar con profesional médico'
          ],
          detections: result.detections || [],
          fdi: generateFDIChart(result.detections || []),
          processedImageUrl: result.image_url // Add the processed image URL
        });
      } else {
        throw new Error('Error en el análisis');
      }
    } catch (err) {
      console.error('Analysis error:', err);
      setError('Error al analizar la imagen. Usando resultado simulado.');
      
      // Fallback to mock result
      setAnalysisResult({
        dientesDetectados: 14,
        cariesDetectadas: 2,
        confianza: confidence[0],
        recomendaciones: [
          'Resultado simulado - API no disponible',
          'Tratamiento urgente diente 18 (caries profunda)',
          'Empaste preventivo diente 13',
          'Limpieza general recomendada'
        ],
        fdi: [
          { diente: 18, estado: 'caries', severidad: 'alta' },
          { diente: 17, estado: 'sano', severidad: null },
          { diente: 16, estado: 'sano', severidad: null },
          { diente: 15, estado: 'sano', severidad: null },
          { diente: 14, estado: 'sano', severidad: null },
          { diente: 13, estado: 'caries', severidad: 'baja' },
          { diente: 12, estado: 'sano', severidad: null },
          { diente: 11, estado: 'sano', severidad: null },
        ]
      });
    } finally {
      setIsAnalyzing(false);
    }
  };

  const generateFDIChart = (detections: any[]) => {
    // Generate FDI chart from detections
    const fdiNumbers = [18, 17, 16, 15, 14, 13, 12, 11, 21, 22, 23, 24, 25, 26, 27, 28];
    return fdiNumbers.map(num => {
      const detection = detections.find(d => d.fdi_number === num.toString());
      return {
        diente: num,
        estado: detection ? (detection.class === 'caries' ? 'caries' : 'sano') : 'sano',
        severidad: detection && detection.class === 'caries' ? 
          (detection.confidence > 0.8 ? 'alta' : 'baja') : null
      };
    });
  };

  const handleSaveAnalysis = async () => {
    if (!analysisResult || !selectedPatient) {
      alert('Seleccione un paciente y complete el análisis antes de guardar');
      return;
    }

    try {
      const selectedPatientInfo = patients.find(p => p.id === selectedPatient);
      if (!selectedPatientInfo) {
        alert('Error: Paciente no encontrado');
        return;
      }

      // Crear objeto de análisis guardado
      const savedAnalysis = {
        id: Date.now().toString(),
        patientId: selectedPatient,
        patientName: selectedPatientInfo.nombre,
        patientAge: selectedPatientInfo.edad,
        patientPhone: selectedPatientInfo.telefono,
        analysisDate: new Date().toISOString(),
        results: analysisResult,
        imageUrl: uploadedImage,
        confidence: confidence[0],
        analysisType: analysisType,
        includeFDI: includeFDI
      };

      // Guardar usando LocalStorageManager (con gestión automática de espacio)
      const saveSuccess = await LocalStorageManager.saveAnalysis(savedAnalysis);
      
      if (!saveSuccess) {
        alert('⚠️ Error al guardar el análisis. El almacenamiento local está lleno.\n\nPuede:\n1. Borrar análisis antiguos desde el módulo de Reportes\n2. Limpiar el navegador\n3. Intentar de nuevo');
        return;
      }

      // Limpiar estado temporal al guardar análisis exitosamente
      clearCurrentAnalysisState();
      
      // Actualizar lista de análisis recientes
      loadRecentAnalyses();
      
      // Notificar cambio para que otros componentes se actualicen
      window.dispatchEvent(new CustomEvent('localAnalysisUpdated'));

      // Nota: Backend save endpoint no implementado aún - usando solo localStorage para demo

      // Mostrar mensaje de éxito simple
      alert(`✅ Análisis guardado exitosamente\n\nPaciente: ${selectedPatientInfo.nombre}\nFecha: ${new Date().toLocaleDateString('es-ES')}\nResultados: ${analysisResult.dientesDetectados - analysisResult.cariesDetectadas} dientes sanos, ${analysisResult.cariesDetectadas} caries detectadas\n\n📋 Puede generar reportes desde el módulo de Reportes`);
      
    } catch (error) {
      console.error('Error saving analysis:', error);
      alert('❌ Error al guardar el análisis. Intente nuevamente.');
    }
  };

  const generateReportContent = () => {
    if (!analysisResult) return '';
    
    const selectedPatientInfo = patients.find(p => p.id === selectedPatient);
    const patientName = selectedPatientInfo?.nombre || 'Paciente no identificado';
    const patientAge = selectedPatientInfo?.edad || 'N/A';
    const patientPhone = selectedPatientInfo?.telefono || 'N/A';
    
    return `
REPORTE DE ANÁLISIS DENTAL
Sistema YOLOv12 - Detección de Caries Automatizada

INFORMACIÓN DEL PACIENTE
Nombre: ${patientName}
Edad: ${patientAge} años
Teléfono: ${patientPhone}

RESUMEN EJECUTIVO
Total de Dientes Detectados: ${analysisResult.dientesDetectados}
Dientes Sanos: ${analysisResult.dientesDetectados - analysisResult.cariesDetectadas}
Dientes con Caries: ${analysisResult.cariesDetectadas}
Índice de Salud Oral: ${analysisResult.dientesDetectados > 0 ? (((analysisResult.dientesDetectados - analysisResult.cariesDetectadas) / analysisResult.dientesDetectados) * 100).toFixed(1) : 0}%
Confianza Promedio del Análisis: ${analysisResult.confianza}%

ANÁLISIS DETALLADO
${analysisResult.detections.map((det: any, i: number) => 
  `Detección #${i+1}: ${det.class === 'caries' ? 'Caries Detectada' : 'Diente Sano'}
  Confianza del Modelo: ${(det.confidence * 100).toFixed(1)}%
  Coordenadas: X1:${det.bbox[0]}, Y1:${det.bbox[1]}, X2:${det.bbox[2]}, Y2:${det.bbox[3]}
  ${det.fdi_number ? `Número FDI: ${det.fdi_number}` : ''}`
).join('\n\n')}

RECOMENDACIONES DE TRATAMIENTO
${analysisResult.recomendaciones.map((rec: string, i: number) => `${i+1}. ${rec}`).join('\n')}

INFORMACIÓN TÉCNICA
Umbral de Confianza Utilizado: ${confidence[0]}%
Tipo de Análisis: ${analysisType === 'caries' ? 'Detección de Caries' : analysisType === 'complete' ? 'Análisis Completo' : 'Solo FDI'}
Fecha del Análisis: ${new Date().toLocaleString()}

AVISO MÉDICO
Este análisis es generado automáticamente por IA y debe ser validado por un profesional odontológico.
Los resultados no sustituyen el criterio clínico profesional.
    `;
  };

  const handleGeneratePDF = () => {
    if (!analysisResult) {
      alert('Complete el análisis antes de generar el PDF');
      return;
    }
    // Show preview first
    setShowPDFPreview(true);
  };

  const handleDownloadPDF = async () => {
    if (!analysisResult || !selectedPatient) {
      alert('❌ Complete el análisis antes de generar el PDF');
      return;
    }

    try {
      const selectedPatientInfo = patients.find(p => p.id === selectedPatient);
      if (!selectedPatientInfo) {
        alert('❌ Información del paciente no encontrada');
        return;
      }

      // Crear datos del análisis en el formato correcto
      const analysisData = {
        id: Date.now().toString(),
        patientId: selectedPatient,
        patientName: selectedPatientInfo.nombre,
        patientAge: selectedPatientInfo.edad,
        patientPhone: selectedPatientInfo.telefono,
        analysisDate: new Date().toISOString(),
        results: analysisResult,
        imageUrl: uploadedImage,
        confidence: confidence[0]
      };

      // Generar PDF usando el servicio profesional
      const pdfResult = await reportService.generateProfessionalFromAnalysis(analysisData);
      
      if (pdfResult.success && pdfResult.downloadUrl) {
        // Descargar el reporte
        const a = document.createElement('a');
        a.href = pdfResult.downloadUrl;
        a.download = pdfResult.filename || `reporte_dental_${selectedPatientInfo.nombre}_${new Date().toISOString().split('T')[0]}.txt`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        
        alert(`🎉 Reporte profesional descargado exitosamente\n\nArchivo: ${pdfResult.filename}`);
      } else {
        alert(`⚠️ Error al generar el reporte: ${pdfResult.error}`);
      }
    } catch (error) {
      console.error('Error generating PDF:', error);
      alert('❌ Error al generar el reporte profesional');
    }
    
    setShowPDFPreview(false);
  };

  const handleShareAnalysis = () => {
    if (!analysisResult) {
      alert('Complete el análisis antes de compartir');
      return;
    }
    
    if (navigator.share) {
      navigator.share({
        title: 'Análisis Dental',
        text: `Análisis dental completado: ${analysisResult.dientesDetectados} dientes detectados, ${analysisResult.cariesDetectadas} caries encontradas`,
        url: window.location.href
      });
    } else {
      // Fallback: copy to clipboard
      const shareText = `Análisis Dental - ${analysisResult.dientesDetectados} dientes detectados, ${analysisResult.cariesDetectadas} caries encontradas. Confianza: ${analysisResult.confianza}%`;
      navigator.clipboard.writeText(shareText).then(() => {
        alert('Resumen del análisis copiado al portapapeles');
      });
    }
  };

  const selectedPatientData = Array.isArray(patients) ? patients.find(p => p.id === selectedPatient) : null;

  // Convert patients to ComboBox options - only show names in dropdown
  const patientOptions: ComboboxOption[] = Array.isArray(patients) 
    ? patients.map(patient => ({
        value: patient.id,
        label: patient.nombre,
        // No description to keep dropdown clean
      }))
    : [];

  // Debug logs (remove in production)
  // console.log('Patients loaded:', patients.length, patients);
  // console.log('Patient options:', patientOptions.length, patientOptions);

  return (
    <div className="p-6 space-y-6 bg-gray-50 min-h-screen">
      {/* Error Alert */}
      {error && (
        <Alert className="border-orange-200 bg-orange-50">
          <AlertCircle className="h-4 w-4 text-orange-600" />
          <AlertDescription className="text-orange-800">
            {error}
            {error.includes('QuotaExceeded') && (
              <div className="mt-2">
                <Button
                  onClick={() => {
                    LocalStorageManager.emergencyCleanup();
                    clearCurrentAnalysisState();
                    window.location.reload();
                  }}
                  className="bg-red-600 hover:bg-red-700 text-white text-xs px-3 py-1"
                >
                  🧹 Limpiar Almacenamiento y Recargar
                </Button>
              </div>
            )}
          </AlertDescription>
        </Alert>
      )}

      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Nuevo Análisis Dental</h1>
          <p className="text-gray-600">Realiza un nuevo análisis de imagen dental con IA avanzada</p>
        </div>
        <Button
          onClick={handleNewAnalysis}
          className="bg-blue-600 hover:bg-blue-700 text-white flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          Generar Nuevo Análisis
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 relative">
        {/* Main Analysis Form */}
        <div className="lg:col-span-2 space-y-6 relative">
          {/* Step 1: Patient Selection */}
          <Card className="overflow-visible relative">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <span className="w-6 h-6 bg-blue-600 text-white rounded-full flex items-center justify-center text-sm">1</span>
                Seleccionar Paciente
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="relative">
                  <Label htmlFor="patient">Paciente Seleccionado</Label>
                  <Combobox
                    options={patientOptions}
                    value={selectedPatient}
                    onValueChange={setSelectedPatient}
                    placeholder="Buscar y seleccionar paciente..."
                    searchPlaceholder="Buscar por nombre, ID o teléfono..."
                    emptyText="No se encontraron pacientes. Verifique que hay pacientes registrados."
                    className="w-full"
                    disabled={false}
                  />
                </div>
                
                {selectedPatientData && (
                  <div className="mt-3 p-4 bg-gradient-to-r from-blue-50 to-blue-100 rounded-lg border border-blue-200">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 bg-blue-600 rounded-full flex items-center justify-center shadow-md">
                          <User className="w-6 h-6 text-white" />
                        </div>
                        <div>
                          <h3 className="font-semibold text-gray-900">{selectedPatientData.nombre}</h3>
                          <div className="flex items-center gap-4 text-sm text-gray-600 mt-1">
                            <span className="flex items-center gap-1">
                              <Calendar className="w-4 h-4" />
                              {selectedPatientData.edad} años
                            </span>
                            <span>{selectedPatientData.telefono}</span>
                          </div>
                        </div>
                      </div>
                      <Button 
                        size="sm" 
                        variant="outline"
                        className="bg-white hover:bg-gray-50"
                        onClick={() => setSelectedPatient('')}
                      >
                        Cambiar
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Step 2: Image Upload */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <span className="w-6 h-6 bg-blue-600 text-white rounded-full flex items-center justify-center text-sm">2</span>
                Cargar Imagen Dental
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div
                className={`
                  border-2 border-dashed rounded-lg p-8 text-center transition-colors
                  ${uploadedImage ? 'border-green-300 bg-green-50' : 'border-gray-300 hover:border-blue-400 hover:bg-blue-50'}
                `}
                onDragOver={handleDragOver}
                onDrop={handleDrop}
              >
                {uploadedImage ? (
                  <div className="space-y-4">
                    <img 
                      src={uploadedImage} 
                      alt="Uploaded" 
                      className="max-w-full max-h-64 mx-auto rounded-lg"
                    />
                    <div className="flex gap-2 justify-center">
                      <Button 
                        variant="outline" 
                        onClick={() => fileInputRef.current?.click()}
                      >
                        Cambiar Imagen
                      </Button>
                      <Button 
                        variant="outline" 
                        onClick={() => setUploadedImage(null)}
                      >
                        Eliminar
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <ImageIcon className="w-16 h-16 text-gray-400 mx-auto" />
                    <div>
                      <h3 className="text-lg font-medium">Arrastra una imagen aquí</h3>
                      <p className="text-gray-600">o</p>
                      <Button 
                        variant="outline" 
                        onClick={() => fileInputRef.current?.click()}
                        className="mt-2"
                      >
                        <Upload className="w-4 h-4 mr-2" />
                        Seleccionar
                      </Button>
                    </div>
                    <p className="text-sm text-gray-500">
                      Formatos: JPG, PNG, BMP, DICOM, TIFF (Máx: 10MB)
                    </p>
                  </div>
                )}
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="hidden"
              />
            </CardContent>
          </Card>

          {/* Step 3: Analysis Configuration */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <span className="w-6 h-6 bg-blue-600 text-white rounded-full flex items-center justify-center text-sm">3</span>
                Configuración del Análisis
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <Label>Umbral de Confianza: {confidence[0]}%</Label>
                <Slider
                  value={confidence}
                  onValueChange={setConfidence}
                  max={90}
                  min={10}
                  step={1}
                  className="mt-2"
                />
                <p className="text-sm text-gray-500 mt-1">
                  Ajusta la sensibilidad del análisis (mayor = más estricto)
                </p>
              </div>

              <div>
                <Label>Tipo de Análisis</Label>
                <div className="space-y-3 mt-2">
                  <div className="flex items-center space-x-2">
                    <Checkbox 
                      id="caries" 
                      checked={analysisType === 'caries'} 
                      onCheckedChange={() => setAnalysisType('caries')}
                    />
                    <Label htmlFor="caries" className="text-sm">
                      Detección de Caries (Estándar) - Recomendado
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Checkbox 
                      id="complete" 
                      checked={analysisType === 'complete'} 
                      onCheckedChange={() => setAnalysisType('complete')}
                    />
                    <Label htmlFor="complete" className="text-sm">
                      Análisis Completo (Experimental - requiere más tiempo)
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Checkbox 
                      id="fdi" 
                      checked={analysisType === 'fdi'} 
                      onCheckedChange={() => setAnalysisType('fdi')}
                    />
                    <Label htmlFor="fdi" className="text-sm">
                      Solo Identificación FDI (Rápido)
                    </Label>
                  </div>
                  
                  <div className="mt-4 p-3 bg-blue-50 rounded-lg">
                    <div className="flex items-center space-x-2 mb-2">
                      <Checkbox 
                        id="include-fdi" 
                        checked={includeFDI} 
                        onCheckedChange={setIncludeFDI}
                      />
                      <Label htmlFor="include-fdi" className="text-sm font-medium">
                        Incluir Numeración FDI en Resultados
                      </Label>
                    </div>
                    <p className="text-xs text-gray-600 ml-6">
                      Muestra la numeración dental estándar FDI en los resultados
                    </p>
                  </div>
                </div>
              </div>

              <div className="border-t pt-4">
                <h4 className="font-medium mb-2">⚙️ Opciones Avanzadas</h4>
                <div className="text-sm text-gray-600 space-y-1">
                  <p>• Modelo: YOLOv12 Activo</p>
                  <p>• HuggingFace: Conectado</p>
                  <p>• Estado: Sistema Listo</p>
                </div>
              </div>

              <Button 
                className="w-full bg-green-600 hover:bg-green-700 text-white"
                onClick={handleAnalysis}
                disabled={!uploadedImage || isAnalyzing}
              >
                {isAnalyzing ? (
                  <>
                    <div className="animate-spin mr-2 h-4 w-4 border-2 border-white border-t-transparent rounded-full"></div>
                    Analizando Imagen...
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4 mr-2" />
                    Analizar
                  </>
                )}
              </Button>
            </CardContent>
          </Card>

          {/* Analysis Results */}
          {analysisResult && (
            <Card className="border-green-200 bg-green-50">
              <CardHeader>
                <CardTitle className="text-green-800 flex items-center gap-2">
                  <Activity className="w-5 h-5" />
                  Resultado del Análisis
                </CardTitle>
                <CardDescription className="text-green-700">
                  Análisis completado con {analysisResult.confianza}% de confianza
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Detection Summary */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="bg-white p-4 rounded-lg text-center">
                    <div className="text-2xl font-semibold text-blue-600">{analysisResult.dientesDetectados}</div>
                    <p className="text-sm text-gray-600">Dientes Detectados</p>
                  </div>
                  <div className="bg-white p-4 rounded-lg text-center">
                    <div className="text-2xl font-semibold text-red-600">{analysisResult.cariesDetectadas}</div>
                    <p className="text-sm text-gray-600">Caries Detectadas</p>
                  </div>
                  <div className="bg-white p-4 rounded-lg text-center">
                    <div className="text-2xl font-semibold text-green-600">{analysisResult.confianza}%</div>
                    <p className="text-sm text-gray-600">Confianza</p>
                  </div>
                </div>

                {/* Processed Image with Detections */}
                {processedImageUrl && (
                  <div className="bg-white p-4 rounded-lg">
                    <div className="flex justify-between items-center mb-3">
                      <h4 className="font-medium">Imagen con Detecciones Marcadas</h4>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setImageZoom(!imageZoom)}
                        className="flex items-center gap-2"
                      >
                        {imageZoom ? <ZoomOut className="w-4 h-4" /> : <ZoomIn className="w-4 h-4" />}
                        {imageZoom ? 'Reducir' : 'Ampliar'}
                      </Button>
                    </div>
                    <div className="relative overflow-auto">
                      <img 
                        src={processedImageUrl} 
                        alt="Análisis con detecciones marcadas" 
                        className={`rounded-lg border shadow-sm transition-all duration-300 ${
                          imageZoom ? 'w-full max-w-none' : 'w-full max-w-2xl mx-auto'
                        }`}
                        style={{
                          transform: imageZoom ? 'scale(1.5)' : 'scale(1)',
                          transformOrigin: 'center',
                          cursor: imageZoom ? 'zoom-out' : 'zoom-in'
                        }}
                        onClick={() => setImageZoom(!imageZoom)}
                        onError={(e) => {
                          console.warn('Error loading processed image:', processedImageUrl);
                          // Show error message instead
                          const errorDiv = document.createElement('div');
                          errorDiv.className = 'text-center p-4 text-gray-500 bg-gray-50 rounded border-2 border-dashed';
                          errorDiv.innerHTML = 'Error cargando imagen procesada<br><small>Verificar conexión con HuggingFace</small>';
                          e.currentTarget.parentElement?.replaceChild(errorDiv, e.currentTarget);
                        }}
                      />
                      <div className="mt-4 text-sm text-gray-600 bg-gray-50 p-3 rounded border">
                        <div className="grid grid-cols-2 gap-2">
                          <div className="flex items-center gap-2">
                            <div className="w-4 h-4 bg-green-500 rounded"></div>
                            <span><strong>Cajas verdes:</strong> Dientes sanos</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <div className="w-4 h-4 bg-red-500 rounded"></div>
                            <span><strong>Cajas rojas:</strong> Caries detectadas</span>
                          </div>
                        </div>
                        <div className="mt-2 text-xs text-gray-500">
                          Los números en las cajas corresponden a la numeración FDI dental. Haz clic en la imagen para ampliar.
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* FDI Chart */}
                {(includeFDI || analysisType === 'fdi') && (
                <div className="bg-white p-4 rounded-lg">
                  <h4 className="font-medium mb-3">Carta Dental FDI - Vista Completa</h4>
                  <div className="grid grid-cols-8 gap-2 mb-4">
                    {analysisResult.fdi.map((diente: any) => (
                      <div
                        key={diente.diente}
                        className={`
                          w-8 h-8 rounded flex items-center justify-center text-xs font-medium
                          ${diente.estado === 'sano' ? 'bg-green-100 text-green-800' : 
                            diente.severidad === 'alta' ? 'bg-red-100 text-red-800' : 'bg-orange-100 text-orange-800'}
                        `}
                      >
                        {diente.diente}
                      </div>
                    ))}
                  </div>
                  <div className="flex gap-4 text-sm">
                    <div className="flex items-center gap-1">
                      <div className="w-3 h-3 bg-green-100 rounded"></div>
                      <span>Sano</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <div className="w-3 h-3 bg-orange-100 rounded"></div>
                      <span>Caries</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <div className="w-3 h-3 bg-red-100 rounded"></div>
                      <span>Caries Severa</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <div className="w-3 h-3 bg-gray-100 rounded"></div>
                      <span>No visible</span>
                    </div>
                  </div>
                </div>
                )}

                {/* Recommendations */}
                <div className="bg-white p-4 rounded-lg">
                  <h4 className="font-medium mb-3">📋 Recomendaciones</h4>
                  <ul className="space-y-2">
                    {analysisResult.recomendaciones.map((rec: string, idx: number) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="text-blue-600">•</span>
                        <span className="text-sm">{rec}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-3">
                  <Button 
                    className="flex-1 bg-blue-600 hover:bg-blue-700"
                    onClick={handleSaveAnalysis}
                  >
                    Guardar Análisis
                  </Button>
                  <Button 
                    variant="outline" 
                    className="flex-1"
                    onClick={handleGeneratePDF}
                  >
                    Generar Vista Previa
                  </Button>
                  <Button 
                    variant="outline" 
                    className="flex-1"
                    onClick={handleShareAnalysis}
                  >
                    Compartir
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Preview */}
          <Card>
            <CardHeader>
              <CardTitle>Vista Previa</CardTitle>
            </CardHeader>
            <CardContent>
              {uploadedImage ? (
                <div className="space-y-3">
                  {/* Always show original uploaded image in preview, processed image shows in results section */}
                  <div className="relative">
                    <img 
                      src={uploadedImage} 
                      alt="Imagen original cargada" 
                      className="w-full rounded-lg border shadow-sm"
                    />
                    {!analysisResult && (
                      <div className="absolute top-2 left-2 bg-blue-600 text-white px-2 py-1 rounded-md text-xs font-medium">
                        📤 Original
                      </div>
                    )}
                    {analysisResult && (
                      <div className="absolute top-2 left-2 bg-green-600 text-white px-2 py-1 rounded-md text-xs font-medium">
                        ✅ Analizada
                      </div>
                    )}
                  </div>
                  
                  {/* Status indicator */}
                  {analysisResult ? (
                    <div className="text-xs text-green-700 bg-green-50 p-2 rounded border border-green-200">
                      ✅ Análisis completado - Ver resultados detallados abajo con detecciones marcadas
                    </div>
                  ) : isAnalyzing ? (
                    <div className="text-xs text-blue-700 bg-blue-50 p-2 rounded border border-blue-200">
                      🔄 Analizando imagen - Los resultados aparecerán abajo
                    </div>
                  ) : (
                    <div className="text-xs text-gray-700 bg-gray-50 p-2 rounded border border-gray-200">
                      📋 Imagen lista para análisis - Presiona "Analizar" para procesar
                    </div>
                  )}
                  
                  {/* Image info */}
                  <div className="text-sm text-gray-600 space-y-1">
                    <p><strong>Información de la imagen</strong></p>
                    <p>• Dimensiones: {imageInfo ? `${imageInfo.width}x${imageInfo.height}` : '—'} px</p>
                    <p>• Tamaño: {imageInfo ? `${(imageInfo.size / (1024 * 1024)).toFixed(2)}` : '—'} MB</p>
                    <p>• Formato: {imageInfo?.format || '—'}</p>
                    <p>• Estado: {processedImageUrl ? '✅ Procesada' : uploadedImage ? '📤 Cargada' : '—'}</p>
                    {analysisResult && (
                      <>
                        <p>• Dientes detectados: {analysisResult.dientesDetectados}</p>
                        <p>• Caries encontradas: {analysisResult.cariesDetectadas}</p>
                        <p>• Confianza: {analysisResult.confianza}%</p>
                      </>
                    )}
                  </div>
                </div>
              ) : (
                <div className="text-center py-8 text-gray-500">
                  <ImageIcon className="w-12 h-12 mx-auto mb-2 text-gray-300" />
                  <p>Sin imagen cargada</p>
                  <p className="text-sm">Sube una imagen dental para ver la vista previa y análisis</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Recent Analyses */}
          <Card>
            <CardHeader>
              <CardTitle>Análisis Recientes</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {recentAnalyses.length === 0 ? (
                <div className="text-center py-6 text-gray-500">
                  <Activity className="w-8 h-8 mx-auto mb-2 text-gray-300" />
                  <p className="text-sm">No hay análisis recientes</p>
                  <p className="text-xs">Los análisis guardados aparecerán aquí</p>
                </div>
              ) : (
                recentAnalyses.map((analysis) => (
                  <div key={analysis.id} className="p-3 bg-gray-50 rounded-lg border hover:bg-gray-100 transition-colors">
                    <div className="flex items-center gap-2 mb-2">
                      <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                        <User className="w-4 h-4 text-blue-600" />
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-medium">{analysis.patientName}</p>
                        <p className="text-xs text-gray-500">
                          {new Date(analysis.analysisDate).toLocaleDateString('es-ES')} - {new Date(analysis.analysisDate).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center justify-between mb-2">
                      <Badge variant={analysis.results?.cariesDetectadas > 0 ? "destructive" : "secondary"}>
                        {analysis.results?.cariesDetectadas || 0} caries detectadas
                      </Badge>
                      <span className="text-xs text-gray-500">
                        {(analysis.results?.dientesDetectados || 0) - (analysis.results?.cariesDetectadas || 0)} sanos
                      </span>
                    </div>
                    <div className="text-xs text-blue-600 mt-2">
                      ✓ Análisis guardado - Ver en módulo Reportes para descargar PDF
                    </div>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* PDF Preview Modal */}
      {showPDFPreview && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-4xl max-h-[90vh] w-full flex flex-col">
            <div className="flex justify-between items-center p-4 border-b">
              <h3 className="text-lg font-semibold">Vista Previa del Reporte</h3>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowPDFPreview(false)}
              >
                <X className="w-4 h-4" />
              </Button>
            </div>
            
            <div className="flex-1 overflow-auto p-6 bg-gray-50">
              <div className="bg-white p-8 rounded shadow-sm max-w-3xl mx-auto">
                <pre className="whitespace-pre-wrap text-sm font-mono leading-relaxed">
                  {generateReportContent()}
                </pre>
              </div>
            </div>
            
            <div className="flex justify-end gap-3 p-4 border-t bg-gray-50">
              <Button
                variant="outline"
                onClick={() => setShowPDFPreview(false)}
              >
                Cancelar
              </Button>
              <Button
                className="bg-blue-600 hover:bg-blue-700"
                onClick={handleDownloadPDF}
              >
                <Download className="w-4 h-4 mr-2" />
                Descargar
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}