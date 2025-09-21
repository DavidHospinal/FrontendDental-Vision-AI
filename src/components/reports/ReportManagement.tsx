import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Badge } from '../ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '../ui/dialog';
import { Search, Download, Trash2, Share, Eye, FileText, Filter, BarChart3, Plus, AlertCircle, Loader2, Settings } from 'lucide-react';
import { mockReports, mockStats } from '../../lib/mock-data';
import { Report } from '../../types';
import { reportService } from '../../services/reportService';
import { patientService } from '../../services/patientService';
import { LocalStorageManager } from '../../utils/localStorageManager';

export function ReportManagement() {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterDate, setFilterDate] = useState('all');
  const [filterType, setFilterType] = useState('all');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  
  // Estados para datos reales
  const [realReports, setRealReports] = useState<any[]>([]);
  const [realStats, setRealStats] = useState<any>(null);
  const [patients, setPatients] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [useRealData, setUseRealData] = useState(false); // Start with localStorage for demo
  
  // Estados para vista previa
  const [previewReport, setPreviewReport] = useState<any>(null);
  const [showPreview, setShowPreview] = useState(false);
  const [previewLoading, setPreviewLoading] = useState(false);
  
  // Estados para gestión de almacenamiento
  const [storageStats, setStorageStats] = useState<any>(null);
  const [showStorageManager, setShowStorageManager] = useState(false);

  // Cargar datos del backend
  useEffect(() => {
    loadData();
    
    // Escuchar cambios en localStorage para recargar datos
    const handleStorageChange = () => {
      loadData();
    };
    
    window.addEventListener('storage', handleStorageChange);
    
    // Custom event para cambios internos de localStorage
    window.addEventListener('localAnalysisUpdated', handleStorageChange);
    
    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('localAnalysisUpdated', handleStorageChange);
    };
  }, []);

  const loadData = async () => {
    try {
      setIsLoading(true);
      setError(null);
      
      // Cargar estadísticas de almacenamiento
      setStorageStats(LocalStorageManager.getStorageStats());
      
      if (useRealData) {
        // Intentar cargar datos reales del backend
        const [reportsResponse, statsResponse, patientsResponse] = await Promise.all([
          reportService.getReports(1, 100),
          reportService.getReportStatistics(),
          patientService.getPatients()
        ]);

        if (reportsResponse.success) {
          setRealReports(reportsResponse.data.reports || []);
        }
        
        if (statsResponse.success) {
          setRealStats(statsResponse.data);
        }
        
        if (patientsResponse.success) {
          setPatients(patientsResponse.data || []);
        }
      } else {
        // Cargar datos de localStorage como fallback
        const savedAnalyses = LocalStorageManager.getAnalyses();
        const savedPatients = JSON.parse(localStorage.getItem('patients') || '[]');
        
        // Convertir análisis guardados a formato de reportes
        const localReports = savedAnalyses.map((analysis: any, index: number) => ({
          id: analysis.id || index.toString(),
          report_id: analysis.id || index.toString(),
          pacienteNombre: analysis.patientName,
          archivo: `reporte_${analysis.patientName?.replace(/\s/g, '_')}_${new Date(analysis.analysisDate).toISOString().split('T')[0]}.pdf`,
          fecha: analysis.analysisDate,
          tipo: 'analisis',
          report_type: 'individual',
          created_at: analysis.analysisDate,
          patient: { name: analysis.patientName },
          filename: `reporte_${analysis.patientName?.replace(/\s/g, '_')}_${new Date(analysis.analysisDate).toISOString().split('T')[0]}.pdf`,
          file_exists: true
        }));
        
        setRealReports(localReports);
        setPatients(savedPatients);
        
        // Estadísticas básicas de localStorage
        setRealStats({
          total_reports: localReports.length,
          reports_by_type: {
            individual: localReports.length,
            comparative: 0,
            summary: 0
          }
        });
      }

    } catch (err) {
      console.error('Error loading reports data:', err);
      setError('Error al cargar los datos. Mostrando datos locales.');
      setUseRealData(false);
      
      // Fallback a datos de localStorage
      const savedAnalyses = LocalStorageManager.getAnalyses();
      const localReports = savedAnalyses.map((analysis: any, index: number) => ({
        id: analysis.id || index.toString(),
        report_id: analysis.id || index.toString(),
        pacienteNombre: analysis.patientName,
        archivo: `reporte_${analysis.patientName?.replace(/\s/g, '_')}.pdf`,
        fecha: analysis.analysisDate,
        tipo: 'analisis',
        report_type: 'individual',
        created_at: analysis.analysisDate,
        patient: { name: analysis.patientName },
        filename: `reporte_${analysis.patientName?.replace(/\s/g, '_')}.pdf`,
        file_exists: true
      }));
      setRealReports(localReports);
    } finally {
      setIsLoading(false);
    }
  };

  // Función para descargar un reporte
  const handleDownloadReport = async (reportId: string, filename: string) => {
    try {
      const blob = await reportService.downloadReport(reportId);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Error downloading report:', error);
      alert('Error al descargar el reporte');
    }
  };

  // Función para eliminar un reporte
  const handleDeleteReport = async (reportId: string) => {
    if (!confirm('¿Está seguro de que desea eliminar este reporte?')) {
      return;
    }

    try {
      const response = await reportService.deleteReport(reportId);
      if (response.success) {
        // Recargar datos
        loadData();
        alert('Reporte eliminado exitosamente');
      } else {
        alert('Error al eliminar el reporte');
      }
    } catch (error) {
      console.error('Error deleting report:', error);
      alert('Error al eliminar el reporte');
    }
  };

  // Función para mostrar vista previa
  const handlePreviewReport = async (report: any) => {
    try {
      setPreviewLoading(true);
      setPreviewReport(report);
      setShowPreview(true);
      
      // Para datos de localStorage, cargar detalles del análisis guardado
      if (!useRealData) {
        const savedAnalyses = LocalStorageManager.getAnalyses();
        const matchingAnalysis = savedAnalyses.find((analysis: any) => 
          analysis.id === report.id || 
          (analysis.patientName === report.pacienteNombre && 
           new Date(analysis.analysisDate).toDateString() === new Date(report.fecha).toDateString())
        );
        
        if (matchingAnalysis) {
          setPreviewReport({ ...report, analysisDetails: matchingAnalysis });
        }
      } else {
        // Cargar detalles del backend para datos reales
        const reportDetails = await reportService.getReport(report.report_id);
        if (reportDetails.success) {
          setPreviewReport({ ...report, ...reportDetails.data });
        }
      }
    } catch (error) {
      console.error('Error loading report preview:', error);
      alert('Error al cargar la vista previa');
    } finally {
      setPreviewLoading(false);
    }
  };

  // Función para limpiar almacenamiento automáticamente
  const handleCleanupStorage = (daysToKeep: number) => {
    const removedCount = LocalStorageManager.cleanupByDate(daysToKeep);
    setStorageStats(LocalStorageManager.getStorageStats());
    loadData();
    alert(`🗑️ Limpieza completada: eliminados ${removedCount} análisis anteriores a ${daysToKeep} días`);
  };

  // Función para mostrar gestión de almacenamiento
  const handleShowStorageManager = () => {
    setStorageStats(LocalStorageManager.getStorageStats());
    setShowStorageManager(true);
  };

  // Usar datos reales o localStorage (no mock)
  const reportsData = useRealData ? realReports : realReports; // Siempre usar realReports (que incluye datos de localStorage)
  const statsData = useRealData ? realStats : realStats; // Siempre usar realStats (que incluye datos de localStorage)

  // Limitar a los últimos 4 reportes y luego aplicar filtros
  const latestReports = reportsData.slice(-4);
  
  const filteredReports = latestReports.filter(report => {
    // Adaptar para estructura de datos (siempre localStorage ahora)
    const patientName = report.pacienteNombre || report.patient?.name || 'N/A';
    const filename = report.archivo || report.filename || report.file_path?.split('/').pop() || 'N/A';
    const reportType = report.tipo || report.report_type || 'individual';

    const matchesSearch = patientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         filename.toLowerCase().includes(searchTerm.toLowerCase());
    
    // Mapear tipos de reporte a tipos de filtro
    let typeForFilter = reportType;
    switch (reportType) {
      case 'individual':
        typeForFilter = 'analisis';
        break;
      case 'comparative':
        typeForFilter = 'diagnostico';
        break;
      case 'summary':
        typeForFilter = 'tratamiento';
        break;
      default:
        typeForFilter = 'analisis';
    }
    
    const matchesType = filterType === 'all' || typeForFilter === filterType;
    
    let matchesDate = true;
    if (filterDate !== 'all') {
      const reportDateStr = report.fecha || report.created_at || report.generated_at;
      const reportDate = new Date(reportDateStr);
      const today = new Date();
      
      switch (filterDate) {
        case 'today':
          matchesDate = reportDate.toDateString() === today.toDateString();
          break;
        case 'week':
          const weekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);
          matchesDate = reportDate >= weekAgo;
          break;
        case 'month':
          const monthAgo = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000);
          matchesDate = reportDate >= monthAgo;
          break;
      }
    }
    
    return matchesSearch && matchesType && matchesDate;
  });

  const getTypeBadge = (tipo: string) => {
    switch (tipo) {
      case 'analisis':
        return <Badge className="bg-blue-100 text-blue-800 hover:bg-blue-100">Análisis</Badge>;
      case 'diagnostico':
        return <Badge className="bg-green-100 text-green-800 hover:bg-green-100">Diagnóstico</Badge>;
      case 'tratamiento':
        return <Badge className="bg-purple-100 text-purple-800 hover:bg-purple-100">Tratamiento</Badge>;
      default:
        return <Badge variant="secondary">{tipo}</Badge>;
    }
  };

  const getTypeIcon = (tipo: string) => {
    switch (tipo) {
      case 'analisis':
        return <BarChart3 className="w-8 h-8 text-blue-600" />;
      case 'diagnostico':
        return <FileText className="w-8 h-8 text-green-600" />;
      case 'tratamiento':
        return <FileText className="w-8 h-8 text-purple-600" />;
      default:
        return <FileText className="w-8 h-8 text-gray-600" />;
    }
  };

  return (
    <div className="p-6 space-y-6 bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Gestión de Reportes</h1>
          <p className="text-gray-600">Administra, descarga y comparte todos los reportes generados</p>
        </div>
        <Button className="bg-blue-600 hover:bg-blue-700 flex items-center gap-2">
          <Plus className="w-4 h-4" />
          Generar Reporte
        </Button>
      </div>

      {/* Loading State */}
      {isLoading && (
        <Card>
          <CardContent className="p-6 text-center">
            <Loader2 className="w-8 h-8 text-blue-600 mx-auto mb-2 animate-spin" />
            <p className="text-gray-600">Cargando reportes...</p>
          </CardContent>
        </Card>
      )}

      {/* Error State */}
      {error && (
        <Card className="border-orange-200 bg-orange-50">
          <CardContent className="p-6">
            <div className="flex items-center gap-2 text-orange-800">
              <AlertCircle className="w-5 h-5" />
              <p>{error}</p>
            </div>
            <Button 
              onClick={() => setUseRealData(true)}
              className="mt-2 bg-orange-600 hover:bg-orange-700"
              size="sm"
            >
              Reintentar
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Stats Cards */}
      {!isLoading && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card>
            <CardContent className="p-6 text-center">
              <FileText className="w-8 h-8 text-blue-600 mx-auto mb-2" />
              <div className="text-2xl font-semibold text-gray-900">
                {statsData?.total_reports || 0}
              </div>
              <p className="text-gray-600">Total Reportes</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6 text-center">
              <BarChart3 className="w-8 h-8 text-green-600 mx-auto mb-2" />
              <div className="text-2xl font-semibold text-gray-900">
                {statsData?.reports_by_type?.individual || 0}
              </div>
              <p className="text-gray-600">Análisis</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6 text-center">
              <FileText className="w-8 h-8 text-orange-600 mx-auto mb-2" />
              <div className="text-2xl font-semibold text-gray-900">
                {statsData?.reports_by_type?.comparative || 0}
              </div>
              <p className="text-gray-600">Diagnósticos</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6 text-center">
              <FileText className="w-8 h-8 text-purple-600 mx-auto mb-2" />
              <div className="text-2xl font-semibold text-gray-900">
                {statsData?.reports_by_type?.summary || 0}
              </div>
              <p className="text-gray-600">Tratamientos</p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Search and Filters */}
      <Card>
        <CardContent className="p-6">
          <div className="flex flex-col lg:flex-row gap-4 items-end">
            {/* Search */}
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <Input
                placeholder="Buscar reportes por paciente o archivo..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            
            {/* Filters */}
            <div className="flex gap-2">
              <Select value={filterDate} onValueChange={setFilterDate}>
                <SelectTrigger className="w-36">
                  <SelectValue placeholder="Fecha" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todas las fechas</SelectItem>
                  <SelectItem value="today">Hoy</SelectItem>
                  <SelectItem value="week">Última semana</SelectItem>
                  <SelectItem value="month">Último mes</SelectItem>
                </SelectContent>
              </Select>

              <Select value={filterType} onValueChange={setFilterType}>
                <SelectTrigger className="w-36">
                  <SelectValue placeholder="Tipo" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos los tipos</SelectItem>
                  <SelectItem value="analisis">Análisis</SelectItem>
                  <SelectItem value="diagnostico">Diagnóstico</SelectItem>
                  <SelectItem value="tratamiento">Tratamiento</SelectItem>
                </SelectContent>
              </Select>

              <div className="flex gap-1 border rounded-md">
                <Button
                  variant={viewMode === 'grid' ? 'default' : 'ghost'}
                  size="sm"
                  onClick={() => setViewMode('grid')}
                  className="rounded-none"
                >
                  ⊞
                </Button>
                <Button
                  variant={viewMode === 'list' ? 'default' : 'ghost'}
                  size="sm"
                  onClick={() => setViewMode('list')}
                  className="rounded-none"
                >
                  ☰
                </Button>
              </div>
            </div>
          </div>
          
          <div className="mt-4 text-sm text-gray-600">
            Mostrando {filteredReports.length} de {reportsData.length} reportes
          </div>
        </CardContent>
      </Card>

      {/* Reports Grid/List */}
      <Card>
        <CardHeader>
          <CardTitle>Reportes Generados</CardTitle>
          <CardDescription>
            Lista completa de reportes disponibles para descarga
          </CardDescription>
        </CardHeader>
        <CardContent>
          {viewMode === 'grid' ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredReports.map((report) => (
                <Card key={useRealData ? report.report_id : report.id} className="hover:shadow-md transition-shadow">
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center gap-3">
                        {getTypeIcon(useRealData 
                          ? (['individual', 'comparative', 'summary'].includes(report.report_type) 
                             ? (report.report_type === 'individual' ? 'analisis' 
                                : report.report_type === 'comparative' ? 'diagnostico' 
                                : 'tratamiento')
                             : 'analisis')
                          : report.tipo
                        )}
                        <div>
                          <h3 className="font-medium">
                            {report.pacienteNombre || report.patient?.name || 'N/A'}
                          </h3>
                          <p className="text-sm text-gray-500">
                            {report.archivo || report.filename || report.file_path?.split('/').pop() || 'N/A'}
                          </p>
                        </div>
                      </div>
                      {getTypeBadge(
                        report.tipo || 
                        (['individual', 'comparative', 'summary'].includes(report.report_type) 
                           ? (report.report_type === 'individual' ? 'analisis' 
                              : report.report_type === 'comparative' ? 'diagnostico' 
                              : 'tratamiento')
                           : 'analisis')
                      )}
                    </div>
                    
                    <div className="text-sm text-gray-600 mb-4">
                      <p>Fecha: {new Date(report.fecha || report.created_at || report.generated_at).toLocaleDateString('es-ES')} - {new Date(report.fecha || report.created_at || report.generated_at).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })}</p>
                      <p>
                        {useRealData 
                          ? `Report ID: ${report.report_id || 'N/A'}`
                          : `Paciente ID: ${report.pacienteId}`
                        }
                      </p>
                      {useRealData && report.file_exists === false && (
                        <p className="text-red-600">⚠️ Archivo no encontrado</p>
                      )}
                    </div>

                    <div className="flex gap-2">
                      <Button 
                        variant="outline" 
                        size="sm" 
                        className="flex-1"
                        onClick={() => handlePreviewReport(report)}
                        disabled={false}
                      >
                        <Eye className="w-4 h-4 mr-1" />
                        Vista Previa
                      </Button>
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={async () => {
                          // Confirmación antes de generar y descargar
                          const shouldDownload = confirm(`📋 ¿Deseas generar y descargar el reporte profesional?\n\nPaciente: ${report.pacienteNombre}\nFecha: ${new Date(report.fecha).toLocaleDateString('es-ES')}\n\n📄 Se generará un reporte con todos los estilos profesionales`);
                          
                          if (!shouldDownload) return;
                          
                          try {
                            // Para datos de localStorage, obtener datos reales del análisis
                            const savedAnalyses = LocalStorageManager.getAnalyses();
                            const matchingAnalysis = savedAnalyses.find((analysis: any) => 
                              analysis.id === report.id || 
                              (analysis.patientName === report.pacienteNombre && 
                               new Date(analysis.analysisDate).toDateString() === new Date(report.fecha).toDateString())
                            );
                            
                            const analysisData = {
                              id: report.id,
                              patientId: report.pacienteId || 'unknown',
                              patientName: report.pacienteNombre,
                              patientAge: matchingAnalysis?.patientAge,
                              patientPhone: matchingAnalysis?.patientPhone,
                              analysisDate: report.fecha,
                              results: matchingAnalysis?.results || {
                                dientesDetectados: 0,
                                cariesDetectadas: 0,
                                confianza: 0
                              },
                              confidence: matchingAnalysis?.confidence || 0,
                              imageUrl: matchingAnalysis?.processedImageUrl || matchingAnalysis?.uploadedImage
                            };
                            
                            const pdfResult = await reportService.generateProfessionalFromAnalysis(analysisData);
                            
                            if (pdfResult.success && pdfResult.downloadUrl) {
                              const a = document.createElement('a');
                              a.href = pdfResult.downloadUrl;
                              a.download = pdfResult.filename || `reporte_${report.pacienteNombre}_${new Date().toISOString().split('T')[0]}.txt`;
                              document.body.appendChild(a);
                              a.click();
                              document.body.removeChild(a);
                              
                              alert(`🎉 Reporte profesional descargado exitosamente\n\nArchivo: ${pdfResult.filename}\n\n📋 El reporte incluye todos los estilos profesionales`);
                            } else {
                              alert(`⚠️ Error: ${pdfResult.error}`);
                            }
                          } catch (error) {
                            console.error('Error downloading report:', error);
                            alert('❌ Error al descargar el reporte');
                          }
                        }}
                        disabled={false}
                      >
                        <Download className="w-4 h-4" />
                      </Button>
                      <Button variant="outline" size="sm">
                        <Share className="w-4 h-4" />
                      </Button>
                      {useRealData && (
                        <Button 
                          variant="outline" 
                          size="sm" 
                          className="text-red-600 hover:text-red-700"
                          onClick={() => handleDeleteReport(report.report_id)}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <div className="space-y-4">
              {filteredReports.map((report) => (
                <div key={useRealData ? report.report_id : report.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <div className="flex items-center gap-4">
                    {getTypeIcon(useRealData 
                      ? (['individual', 'comparative', 'summary'].includes(report.report_type) 
                         ? (report.report_type === 'individual' ? 'analisis' 
                            : report.report_type === 'comparative' ? 'diagnostico' 
                            : 'tratamiento')
                         : 'analisis')
                      : report.tipo
                    )}
                    <div>
                      <h3 className="font-medium">
                        {useRealData 
                          ? (report.patient?.name || 'N/A')
                          : report.pacienteNombre
                        }
                      </h3>
                      <p className="text-sm text-gray-500">
                        {useRealData 
                          ? (report.filename || report.file_path?.split('/').pop() || 'N/A')
                          : report.archivo
                        }
                      </p>
                      <p className="text-sm text-gray-400">
                        {new Date(report.fecha || report.created_at || report.generated_at).toLocaleDateString('es-ES')} - {new Date(report.fecha || report.created_at || report.generated_at).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })}
                      </p>
                      {useRealData && report.file_exists === false && (
                        <p className="text-sm text-red-600">⚠️ Archivo no encontrado</p>
                      )}
                    </div>
                    {getTypeBadge(useRealData 
                      ? (['individual', 'comparative', 'summary'].includes(report.report_type) 
                         ? (report.report_type === 'individual' ? 'analisis' 
                            : report.report_type === 'comparative' ? 'diagnostico' 
                            : 'tratamiento')
                         : 'analisis')
                      : report.tipo
                    )}
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => handlePreviewReport(report)}
                      disabled={false}
                    >
                      <Eye className="w-4 h-4" />
                    </Button>
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={async () => {
                        // Confirmación antes de generar y descargar
                        const shouldDownload = confirm(`📋 ¿Deseas generar y descargar el reporte profesional?\n\nPaciente: ${report.pacienteNombre}\nFecha: ${new Date(report.fecha).toLocaleDateString('es-ES')}\n\n📄 Se generará un reporte con todos los estilos profesionales`);
                        
                        if (!shouldDownload) return;
                        
                        try {
                          // Para datos de localStorage, obtener datos reales del análisis
                          const savedAnalyses = LocalStorageManager.getAnalyses();
                          const matchingAnalysis = savedAnalyses.find((analysis: any) => 
                            analysis.id === report.id || 
                            (analysis.patientName === report.pacienteNombre && 
                             new Date(analysis.analysisDate).toDateString() === new Date(report.fecha).toDateString())
                          );
                          
                          const analysisData = {
                            id: report.id,
                            patientId: report.pacienteId || 'unknown',
                            patientName: report.pacienteNombre,
                            patientAge: matchingAnalysis?.patientAge,
                            patientPhone: matchingAnalysis?.patientPhone,
                            analysisDate: report.fecha,
                            results: matchingAnalysis?.results || {
                              dientesDetectados: 0,
                              cariesDetectadas: 0,
                              confianza: 0
                            },
                            confidence: matchingAnalysis?.confidence || 0,
                            imageUrl: matchingAnalysis?.processedImageUrl || matchingAnalysis?.uploadedImage
                          };
                          
                          const pdfResult = await reportService.generateProfessionalFromAnalysis(analysisData);
                          
                          if (pdfResult.success && pdfResult.downloadUrl) {
                            const a = document.createElement('a');
                            a.href = pdfResult.downloadUrl;
                            a.download = pdfResult.filename || `reporte_${report.pacienteNombre}_${new Date().toISOString().split('T')[0]}.txt`;
                            document.body.appendChild(a);
                            a.click();
                            document.body.removeChild(a);
                            
                            alert(`🎉 Reporte profesional descargado exitosamente\n\nArchivo: ${pdfResult.filename}\n\n📋 El reporte incluye todos los estilos profesionales`);
                          } else {
                            alert(`⚠️ Error: ${pdfResult.error}`);
                          }
                        } catch (error) {
                          console.error('Error downloading report:', error);
                          alert('❌ Error al descargar el reporte');
                        }
                      }}
                      disabled={false}
                    >
                      <Download className="w-4 h-4" />
                    </Button>
                    <Button variant="outline" size="sm">
                      <Share className="w-4 h-4" />
                    </Button>
                    {useRealData && (
                      <Button 
                        variant="outline" 
                        size="sm" 
                        className="text-red-600 hover:text-red-700"
                        onClick={() => handleDeleteReport(report.report_id)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          {filteredReports.length === 0 && (
            <div className="text-center py-12">
              <FileText className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No se encontraron reportes</h3>
              <p className="text-gray-600">Ajusta los filtros o genera un nuevo reporte</p>
              <Button className="mt-4">
                <Plus className="w-4 h-4 mr-2" />
                Generar Primer Reporte
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Preview Modal */}
      <Dialog open={showPreview} onOpenChange={setShowPreview}>
        <DialogContent className="max-w-4xl max-h-[90vh] bg-white text-gray-900 border border-gray-200 shadow-xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <FileText className="w-5 h-5 text-blue-600" />
              Vista Previa del Reporte
            </DialogTitle>
            <DialogDescription>
              {previewReport && `Reporte de ${previewReport.patient?.name || 'N/A'} - ${new Date(previewReport.created_at || Date.now()).toLocaleDateString('es-ES')}`}
            </DialogDescription>
          </DialogHeader>
          
          <div className="flex-1 overflow-auto">
            {previewLoading ? (
              <div className="flex items-center justify-center h-64">
                <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
                <span className="ml-2">Cargando vista previa...</span>
              </div>
            ) : previewReport ? (
              <div className="space-y-6">
                {/* Información del reporte */}
                <Card>
                  <CardContent className="p-4">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                      <div>
                        <p className="font-medium text-gray-600">Paciente</p>
                        <p>{previewReport.patient?.name || 'N/A'}</p>
                      </div>
                      <div>
                        <p className="font-medium text-gray-600">Fecha</p>
                        <p>{new Date(previewReport.created_at || Date.now()).toLocaleDateString('es-ES')}</p>
                      </div>
                      <div>
                        <p className="font-medium text-gray-600">Tipo</p>
                        <p>{previewReport.report_type || 'N/A'}</p>
                      </div>
                      <div>
                        <p className="font-medium text-gray-600">Estado</p>
                        <p className={previewReport.file_exists !== false ? 'text-green-600' : 'text-red-600'}>
                          {previewReport.file_exists !== false ? '✓ Disponible' : '⚠️ No disponible'}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Metadatos del reporte */}
                {previewReport.metadata && (
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg">Detalles del Reporte</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                          <p className="font-medium text-gray-600">Tamaño del archivo</p>
                          <p>{previewReport.file_size_mb ? `${previewReport.file_size_mb} MB` : 'N/A'}</p>
                        </div>
                        <div>
                          <p className="font-medium text-gray-600">Descargas</p>
                          <p>{previewReport.download_count || 0}</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                )}

                {/* Placeholder para el contenido del PDF */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Contenido del Reporte</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="bg-gray-100 border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
                      <FileText className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                      <p className="text-gray-600 mb-2">Vista previa del PDF</p>
                      <p className="text-sm text-gray-500 mb-4">
                        La vista previa completa del PDF estará disponible próximamente
                      </p>
                      <Button 
                        onClick={() => {
                          if (previewReport.report_id) {
                            handleDownloadReport(
                              previewReport.report_id, 
                              previewReport.filename || `reporte_${previewReport.report_id}.pdf`
                            );
                          }
                        }}
                        className="bg-blue-600 hover:bg-blue-700"
                        disabled={previewReport.file_exists === false}
                      >
                        <Download className="w-4 h-4 mr-2" />
                        Descargar PDF Completo
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </div>
            ) : (
              <div className="text-center py-8">
                <AlertCircle className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600">No se pudo cargar la información del reporte</p>
              </div>
            )}
          </div>

          <DialogFooter className="flex gap-2">
            <Button variant="outline" onClick={() => setShowPreview(false)}>
              Cerrar
            </Button>
            {previewReport && (
              <>
                <Button 
                  variant="outline"
                  onClick={() => {
                    if (previewReport.report_id) {
                      handleDownloadReport(
                        previewReport.report_id, 
                        previewReport.filename || `reporte_${previewReport.report_id}.pdf`
                      );
                    }
                  }}
                  disabled={previewReport.file_exists === false}
                >
                  <Download className="w-4 h-4 mr-2" />
                  Descargar
                </Button>
                <Button 
                  variant="outline"
                  className="text-red-600 hover:text-red-700"
                  onClick={() => {
                    if (previewReport.report_id) {
                      handleDeleteReport(previewReport.report_id);
                      setShowPreview(false);
                    }
                  }}
                >
                  <Trash2 className="w-4 h-4 mr-2" />
                  Eliminar
                </Button>
              </>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Acciones Rápidas</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Button variant="outline" className="h-20 flex-col gap-2">
              <Plus className="w-6 h-6" />
              Nuevo Reporte
            </Button>
            <Button variant="outline" className="h-20 flex-col gap-2">
              <BarChart3 className="w-6 h-6" />
              Estadísticas
            </Button>
            <Button variant="outline" className="h-20 flex-col gap-2">
              <Download className="w-6 h-6" />
              Exportar Todo
            </Button>
            <Button 
              variant="outline" 
              className="h-20 flex-col gap-2"
              onClick={handleShowStorageManager}
            >
              <Settings className="w-6 h-6" />
              Gestión de Almacenamiento
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Storage Management Dialog */}
      <Dialog open={showStorageManager} onOpenChange={setShowStorageManager}>
        <DialogContent className="max-w-2xl bg-white text-gray-900 border border-gray-200 shadow-xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Settings className="w-5 h-5 text-blue-600" />
              Gestión de Almacenamiento Local
            </DialogTitle>
            <DialogDescription>
              Gestiona el espacio de almacenamiento y elimina análisis antiguos
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-6">
            {/* Estadísticas de almacenamiento */}
            {storageStats && (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <Card className="bg-white border border-gray-200">
                  <CardContent className="p-4 text-center">
                    <FileText className="w-8 h-8 text-blue-600 mx-auto mb-2" />
                    <div className="text-2xl font-semibold">{storageStats.totalAnalyses}</div>
                    <p className="text-sm text-gray-600">Análisis guardados</p>
                  </CardContent>
                </Card>
                <Card className="bg-white border border-gray-200">
                  <CardContent className="p-4 text-center">
                    <BarChart3 className="w-8 h-8 text-green-600 mx-auto mb-2" />
                    <div className="text-2xl font-semibold">{storageStats.storageSize.toFixed(1)}</div>
                    <p className="text-sm text-gray-600">MB usados</p>
                  </CardContent>
                </Card>
                <Card className="bg-white border border-gray-200">
                  <CardContent className="p-4 text-center">
                    <AlertCircle className="w-8 h-8 text-orange-600 mx-auto mb-2" />
                    <div className="text-sm font-semibold">
                      {storageStats.oldestAnalysis ? 
                        new Date(storageStats.oldestAnalysis).toLocaleDateString('es-ES') : 
                        'N/A'
                      }
                    </div>
                    <p className="text-sm text-gray-600">Análisis más antiguo</p>
                  </CardContent>
                </Card>
                <Card className="bg-white border border-gray-200">
                  <CardContent className="p-4 text-center">
                    <Plus className="w-8 h-8 text-purple-600 mx-auto mb-2" />
                    <div className="text-sm font-semibold">
                      {storageStats.newestAnalysis ? 
                        new Date(storageStats.newestAnalysis).toLocaleDateString('es-ES') : 
                        'N/A'
                      }
                    </div>
                    <p className="text-sm text-gray-600">Análisis más reciente</p>
                  </CardContent>
                </Card>
              </div>
            )}

            {/* Opciones de limpieza */}
            <Card className="bg-white border border-gray-200">
              <CardHeader>
                <CardTitle className="text-lg">Opciones de Limpieza Automática</CardTitle>
                <CardDescription>
                  Elimina análisis antiguos para liberar espacio de almacenamiento
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center gap-4">
                    <Button 
                      variant="outline" 
                      className="flex items-center gap-2 bg-white text-gray-900 border-gray-300 hover:bg-gray-50"
                      onClick={() => handleCleanupStorage(7)}
                    >
                      <Trash2 className="w-4 h-4 text-blue-600" />
                      7 días
                    </Button>
                    <span className="text-sm text-gray-600">Eliminar análisis anteriores a 7 días</span>
                  </div>
                  
                  <div className="flex items-center gap-4">
                    <Button 
                      variant="outline" 
                      className="flex items-center gap-2 bg-white text-gray-900 border-gray-300 hover:bg-gray-50"
                      onClick={() => handleCleanupStorage(30)}
                    >
                      <Trash2 className="w-4 h-4 text-orange-600" />
                      30 días
                    </Button>
                    <span className="text-sm text-gray-600">Eliminar análisis anteriores a 30 días</span>
                  </div>
                  
                  <div className="flex items-center gap-4">
                    <Button 
                      variant="outline" 
                      className="flex items-center gap-2 bg-white text-gray-900 border-gray-300 hover:bg-gray-50"
                      onClick={() => handleCleanupStorage(90)}
                    >
                      <Trash2 className="w-4 h-4 text-red-600" />
                      90 días
                    </Button>
                    <span className="text-sm text-gray-600">Eliminar análisis anteriores a 90 días</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Advertencias y recomendaciones */}
            <Card className="border-yellow-200 bg-yellow-50">
              <CardContent className="p-4">
                <div className="flex items-start gap-2">
                  <AlertCircle className="w-5 h-5 text-yellow-600 mt-0.5" />
                  <div>
                    <h4 className="font-medium text-yellow-800">Recomendaciones:</h4>
                    <ul className="text-sm text-yellow-700 mt-1 space-y-1">
                      <li>• El navegador limita el almacenamiento local a ~5-10MB</li>
                      <li>• Las imágenes ocupan más espacio - se comprimen automáticamente</li>
                      <li>• Se recomienda mantener máximo 50 análisis guardados</li>
                      <li>• Los análisis eliminados no se pueden recuperar</li>
                    </ul>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <DialogFooter>
            <Button 
              variant="outline" 
              onClick={() => setShowStorageManager(false)}
              className="text-gray-900 border-gray-300 bg-white hover:bg-gray-50"
            >
              Cerrar
            </Button>
            <Button 
              onClick={() => {
                setStorageStats(LocalStorageManager.getStorageStats());
                loadData();
              }}
              className="bg-blue-600 hover:bg-blue-700 text-white"
            >
              Actualizar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}