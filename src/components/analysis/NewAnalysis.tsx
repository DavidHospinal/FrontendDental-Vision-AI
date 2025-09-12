import { useState, useRef } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Label } from '../ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Slider } from '../ui/slider';
import { Checkbox } from '../ui/checkbox';
import { Upload, Image as ImageIcon, Settings, Play, User, Calendar, Activity } from 'lucide-react';
import { mockPatients, mockAnalyses } from '../../lib/mock-data';
import { Badge } from '../ui/badge';

export function NewAnalysis() {
  const [selectedPatient, setSelectedPatient] = useState('');
  const [confidence, setConfidence] = useState([85]);
  const [analysisType, setAnalysisType] = useState('caries');
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<any>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setUploadedImage(e.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const files = e.dataTransfer.files;
    if (files[0]) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setUploadedImage(e.target?.result as string);
      };
      reader.readAsDataURL(files[0]);
    }
  };

  const handleAnalysis = () => {
    setIsAnalyzing(true);
    
    // Simulate analysis process
    setTimeout(() => {
      setAnalysisResult({
        dientesDetectados: 14,
        cariesDetectadas: 2,
        confianza: confidence[0],
        recomendaciones: [
          'Tratamiento urgente diente 18 (caries profunda)',
          'Empaste preventivo diente 13',
          'Limpieza general recomendada',
          'Próxima revisión en 3 meses'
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
      setIsAnalyzing(false);
    }, 3000);
  };

  const selectedPatientData = mockPatients.find(p => p.id === selectedPatient);
  const recentAnalyses = mockAnalyses.slice(0, 3);

  return (
    <div className="p-6 space-y-6 bg-gray-50 min-h-screen">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-semibold text-gray-900">Nuevo Análisis Dental</h1>
        <p className="text-gray-600">Realiza un nuevo análisis de imagen dental con IA avanzada</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Analysis Form */}
        <div className="lg:col-span-2 space-y-6">
          {/* Step 1: Patient Selection */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <span className="w-6 h-6 bg-blue-600 text-white rounded-full flex items-center justify-center text-sm">1</span>
                Seleccionar Paciente
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="patient">Paciente Seleccionado</Label>
                  <Select value={selectedPatient} onValueChange={setSelectedPatient}>
                    <SelectTrigger>
                      <SelectValue placeholder="Seleccione un paciente" />
                    </SelectTrigger>
                    <SelectContent>
                      {mockPatients.map((patient) => (
                        <SelectItem key={patient.id} value={patient.id}>
                          {patient.nombre} (IP: 2024-{patient.id})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                
                {selectedPatientData && (
                  <div className="p-4 bg-blue-50 rounded-lg">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center">
                        <User className="w-5 h-5 text-white" />
                      </div>
                      <div>
                        <h3 className="font-medium">{selectedPatientData.nombre}</h3>
                        <p className="text-sm text-gray-600">
                          {selectedPatientData.edad} años • {selectedPatientData.telefono}
                        </p>
                      </div>
                      <Button size="sm" variant="outline">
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
                  max={100}
                  min={50}
                  step={1}
                  className="mt-2"
                />
                <p className="text-sm text-gray-500 mt-1">
                  Ajusta la sensibilidad del análisis (mayor = más estricto)
                </p>
              </div>

              <div>
                <Label>Tipo de Análisis</Label>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-2">
                  <div className="flex items-center space-x-2">
                    <Checkbox 
                      id="caries" 
                      checked={analysisType === 'caries'} 
                      onCheckedChange={() => setAnalysisType('caries')}
                    />
                    <Label htmlFor="caries">Detección de Caries (Estándar)</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Checkbox 
                      id="complete" 
                      checked={analysisType === 'complete'} 
                      onCheckedChange={() => setAnalysisType('complete')}
                    />
                    <Label htmlFor="complete">Análisis Completo (Incl. gingivitis, placa)</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Checkbox id="fdi" defaultChecked />
                    <Label htmlFor="fdi">Solo Identificación FDI</Label>
                  </div>
                </div>
              </div>

              <div className="border-t pt-4">
                <h4 className="font-medium mb-2">⚙️ Opciones Avanzadas</h4>
                <div className="text-sm text-gray-600 space-y-1">
                  <p>• Modelo: YOLO17 Activo</p>
                  <p>• GPU Disponible</p>
                  <p>• Colas de análisis: 0 analyses</p>
                </div>
              </div>

              <Button 
                className="w-full bg-green-600 hover:bg-green-700 text-white"
                onClick={handleAnalysis}
                disabled={!selectedPatient || !uploadedImage || isAnalyzing}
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

                {/* FDI Chart */}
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
                  <Button className="flex-1 bg-blue-600 hover:bg-blue-700">
                    💾 Guardar Análisis
                  </Button>
                  <Button variant="outline" className="flex-1">
                    📄 Generar PDF
                  </Button>
                  <Button variant="outline" className="flex-1">
                    📧 Compartir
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
                  <img 
                    src={uploadedImage} 
                    alt="Preview" 
                    className="w-full rounded-lg border"
                  />
                  <div className="text-sm text-gray-600 space-y-1">
                    <p><strong>Información de la imagen</strong></p>
                    <p>• Dimensiones: — px</p>
                    <p>• Tamaño: — MB</p>
                    <p>• Formato: —</p>
                  </div>
                </div>
              ) : (
                <div className="text-center py-8 text-gray-500">
                  <ImageIcon className="w-12 h-12 mx-auto mb-2 text-gray-300" />
                  <p>Sin imagen cargada</p>
                  <p className="text-sm">La imagen aparecerá aquí</p>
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
              {recentAnalyses.map((analysis) => (
                <div key={analysis.id} className="p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center gap-2 mb-2">
                    <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                      <User className="w-4 h-4 text-blue-600" />
                    </div>
                    <div>
                      <p className="text-sm font-medium">{analysis.pacienteNombre}</p>
                      <p className="text-xs text-gray-500">{analysis.fecha}</p>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <Badge variant={analysis.cariesDectectadas > 0 ? "destructive" : "secondary"}>
                      {analysis.cariesDectectadas} caries detectadas
                    </Badge>
                    <span className="text-xs text-gray-500">{analysis.confianza}% salud</span>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}