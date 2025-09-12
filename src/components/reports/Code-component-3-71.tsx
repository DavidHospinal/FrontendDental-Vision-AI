import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Badge } from '../ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Search, Download, Trash2, Share, Eye, FileText, Filter, BarChart3, Plus } from 'lucide-react';
import { mockReports, mockStats } from '../../lib/mock-data';
import { Report } from '../../types';

export function ReportManagement() {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterDate, setFilterDate] = useState('all');
  const [filterType, setFilterType] = useState('all');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  const filteredReports = mockReports.filter(report => {
    const matchesSearch = report.pacienteNombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         report.archivo.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = filterType === 'all' || report.tipo === filterType;
    
    let matchesDate = true;
    if (filterDate !== 'all') {
      const reportDate = new Date(report.fecha);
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

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6 text-center">
            <FileText className="w-8 h-8 text-blue-600 mx-auto mb-2" />
            <div className="text-2xl font-semibold text-gray-900">{mockStats.reportesGenerados}</div>
            <p className="text-gray-600">Total Reportes</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6 text-center">
            <BarChart3 className="w-8 h-8 text-green-600 mx-auto mb-2" />
            <div className="text-2xl font-semibold text-gray-900">
              {mockReports.filter(r => r.tipo === 'analisis').length}
            </div>
            <p className="text-gray-600">Análisis</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6 text-center">
            <FileText className="w-8 h-8 text-orange-600 mx-auto mb-2" />
            <div className="text-2xl font-semibold text-gray-900">
              {mockReports.filter(r => r.tipo === 'diagnostico').length}
            </div>
            <p className="text-gray-600">Diagnósticos</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6 text-center">
            <FileText className="w-8 h-8 text-purple-600 mx-auto mb-2" />
            <div className="text-2xl font-semibold text-gray-900">
              {mockReports.filter(r => r.tipo === 'tratamiento').length}
            </div>
            <p className="text-gray-600">Tratamientos</p>
          </CardContent>
        </Card>
      </div>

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
            Mostrando {filteredReports.length} de {mockReports.length} reportes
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
                <Card key={report.id} className="hover:shadow-md transition-shadow">
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center gap-3">
                        {getTypeIcon(report.tipo)}
                        <div>
                          <h3 className="font-medium">{report.pacienteNombre}</h3>
                          <p className="text-sm text-gray-500">{report.archivo}</p>
                        </div>
                      </div>
                      {getTypeBadge(report.tipo)}
                    </div>
                    
                    <div className="text-sm text-gray-600 mb-4">
                      <p>Fecha: {new Date(report.fecha).toLocaleDateString('es-ES')}</p>
                      <p>Paciente ID: {report.pacienteId}</p>
                    </div>

                    <div className="flex gap-2">
                      <Button variant="outline" size="sm" className="flex-1">
                        <Eye className="w-4 h-4 mr-1" />
                        Vista Previa
                      </Button>
                      <Button variant="outline" size="sm">
                        <Download className="w-4 h-4" />
                      </Button>
                      <Button variant="outline" size="sm">
                        <Share className="w-4 h-4" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <div className="space-y-4">
              {filteredReports.map((report) => (
                <div key={report.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <div className="flex items-center gap-4">
                    {getTypeIcon(report.tipo)}
                    <div>
                      <h3 className="font-medium">{report.pacienteNombre}</h3>
                      <p className="text-sm text-gray-500">{report.archivo}</p>
                      <p className="text-sm text-gray-400">
                        {new Date(report.fecha).toLocaleDateString('es-ES')}
                      </p>
                    </div>
                    {getTypeBadge(report.tipo)}
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <Button variant="outline" size="sm">
                      <Eye className="w-4 h-4" />
                    </Button>
                    <Button variant="outline" size="sm">
                      <Download className="w-4 h-4" />
                    </Button>
                    <Button variant="outline" size="sm">
                      <Share className="w-4 h-4" />
                    </Button>
                    <Button variant="outline" size="sm" className="text-red-600 hover:text-red-700">
                      <Trash2 className="w-4 h-4" />
                    </Button>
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

      {/* Preview Modal Placeholder */}
      <Card className="border-blue-200 bg-blue-50">
        <CardHeader>
          <CardTitle className="text-blue-800">Vista Previa de PDF</CardTitle>
          <CardDescription className="text-blue-700">
            Funcionalidad de vista previa disponible próximamente
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="bg-white p-8 rounded-lg border-2 border-dashed border-blue-300 text-center">
            <FileText className="w-16 h-16 text-blue-400 mx-auto mb-4" />
            <p className="text-blue-800 font-medium">Vista Previa del Reporte</p>
            <p className="text-blue-600 text-sm mt-2">
              Aquí se mostraría la vista previa del PDF seleccionado
            </p>
            <div className="flex gap-2 justify-center mt-4">
              <Button className="bg-blue-600 hover:bg-blue-700">
                <Download className="w-4 h-4 mr-2" />
                Descargar PDF
              </Button>
              <Button variant="outline">
                <Share className="w-4 h-4 mr-2" />
                Compartir
              </Button>
              <Button variant="outline" className="text-red-600 hover:text-red-700">
                <Trash2 className="w-4 h-4 mr-2" />
                Eliminar
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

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
            <Button variant="outline" className="h-20 flex-col gap-2">
              <Share className="w-6 h-6" />
              Compartir Lote
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}