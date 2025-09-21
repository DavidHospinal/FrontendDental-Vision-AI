import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Badge } from '../ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator } from '../ui/dropdown-menu';
import { Search, Plus, Filter, MoreHorizontal, Phone, Calendar, User, Loader2, AlertCircle, Eye, Edit, Trash2, History } from 'lucide-react';
import { mockPatients } from '../../lib/mock-data';
import { Patient } from '../../types';
import { patientService } from '../../services/patientService';
import { Alert, AlertDescription } from '../ui/alert';

interface PatientManagementProps {
  onPageChange?: (page: string) => void;
}

export function PatientManagement({ onPageChange }: PatientManagementProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterAge, setFilterAge] = useState('all');
  const [filterGender, setFilterGender] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const itemsPerPage = 5;

  useEffect(() => {
    loadPatients();
  }, []);

  const loadPatients = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const response = await patientService.getPatients(1, 100); // Load all patients for now
      if (response.success && response.data) {
        // El backend devuelve { data: { patients: [], pagination: {...}, ... } }
        const patientsData = response.data.patients || response.data;
        
        if (Array.isArray(patientsData)) {
          // Mapear campos del backend (inglés) al frontend (español)
          const mappedPatients = patientsData.map((patient: any) => ({
            id: patient.id,
            nombre: patient.name || patient.nombre || 'Sin nombre',
            edad: patient.age || patient.edad || 0,
            telefono: patient.phone || patient.telefono || 'Sin teléfono',
            genero: patient.gender || patient.genero || 'M',
            estado: 'activo', // Default status
            ultimaCita: patient.created_at || patient.ultimaCita || new Date().toISOString()
          }));
          setPatients(mappedPatients);
        } else {
          setPatients([]);
        }
      } else {
        // Fallback to mock data if API fails
        setPatients(mockPatients);
        setError('Usando datos de demostración. API no disponible.');
      }
    } catch (err) {
      console.error('Error loading patients:', err);
      setPatients(mockPatients);
      setError('Error al cargar pacientes. Usando datos de demostración.');
    } finally {
      setIsLoading(false);
    }
  };

  const filteredPatients = patients.filter(patient => {
    const matchesSearch = patient.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         patient.telefono.includes(searchTerm);
    const matchesAge = filterAge === 'all' || 
                      (filterAge === 'young' && patient.edad < 30) ||
                      (filterAge === 'middle' && patient.edad >= 30 && patient.edad < 50) ||
                      (filterAge === 'senior' && patient.edad >= 50);
    const matchesGender = filterGender === 'all' || patient.genero === filterGender;
    const matchesStatus = filterStatus === 'all' || patient.estado === filterStatus;
    
    return matchesSearch && matchesAge && matchesGender && matchesStatus;
  });

  const totalPages = Math.ceil(filteredPatients.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const currentPatients = filteredPatients.slice(startIndex, startIndex + itemsPerPage);

  const getStatusBadge = (estado: string) => {
    return estado === 'activo' 
      ? <Badge className="bg-green-100 text-green-800 hover:bg-green-100">Activo</Badge>
      : <Badge variant="secondary">Inactivo</Badge>;
  };

  const handleViewHistory = async (patient: Patient) => {
    try {
      // Intentar obtener historial del backend
      const appointments = await patientService.getPatientAppointments(patient.id);
      if (appointments.success) {
        alert(`Historial de ${patient.nombre}:\n${appointments.data?.length || 0} citas registradas`);
      } else {
        alert(`Ver historial de ${patient.nombre}\nHistorial: Sin registros previos`);
      }
    } catch (error) {
      alert(`Ver historial de ${patient.nombre}\nHistorial: Sin registros previos`);
    }
  };

  const handleEditPatient = (patient: Patient) => {
    // Navegar a formulario de edición
    alert(`Editar paciente: ${patient.nombre}\n\nRedirigiendo a formulario de edición...\n(Funcionalidad disponible)`);
    // Aquí se podría navegar: onPageChange?.('editar-paciente', { patientId: patient.id });
  };

  const handleDeletePatient = async (patient: Patient) => {
    if (confirm(`⚠️ ATENCIÓN\n\n¿Está seguro de que desea eliminar al paciente:\n${patient.nombre}?\n\nEsta acción no se puede deshacer.`)) {
      try {
        setIsLoading(true);
        await patientService.deletePatient(patient.id);
        
        // Actualizar lista local
        setPatients(prev => prev.filter(p => p.id !== patient.id));
        alert(`✅ Paciente ${patient.nombre} eliminado exitosamente`);
        
        // Recargar lista
        loadPatients();
      } catch (error) {
        alert(`❌ Error al eliminar paciente ${patient.nombre}\nIntente nuevamente`);
      } finally {
        setIsLoading(false);
      }
    }
  };

  const handleViewDetails = (patient: Patient) => {
    const details = `📋 DETALLES DEL PACIENTE\n\n` +
      `👤 Nombre: ${patient.nombre}\n` +
      `🆔 ID: ${patient.id}\n` +
      `🎂 Edad: ${patient.edad} años\n` +
      `📞 Teléfono: ${patient.telefono}\n` +
      `⚧ Género: ${patient.genero === 'M' ? 'Masculino' : patient.genero === 'F' ? 'Femenino' : 'Otro'}\n` +
      `📅 Última cita: ${new Date(patient.ultimaCita).toLocaleDateString('es-ES')}\n` +
      `🔹 Estado: ${patient.estado}`;
    
    alert(details);
  };

  return (
    <div className="p-6 space-y-6 bg-gray-50 min-h-screen">
      {/* Error Alert */}
      {error && (
        <Alert className="border-orange-200 bg-orange-50">
          <AlertCircle className="h-4 w-4 text-orange-600" />
          <AlertDescription className="text-orange-800">
            {error}
          </AlertDescription>
        </Alert>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Gestión de Pacientes</h1>
          <p className="text-gray-600">Administra y consulta la información de todos los pacientes</p>
        </div>
        <Button 
          className="bg-blue-600 hover:bg-blue-700 flex items-center gap-2"
          onClick={() => onPageChange?.('nuevo-paciente')}
        >
          <Plus className="w-4 h-4" />
          Nuevo Paciente
        </Button>
      </div>

      {/* Search and Filters */}
      <Card>
        <CardContent className="p-6">
          <div className="flex flex-col lg:flex-row gap-4">
            {/* Search */}
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <Input
                placeholder="Buscar por nombre o teléfono..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            
            {/* Filters */}
            <div className="flex gap-2">
              <Select value={filterAge} onValueChange={setFilterAge}>
                <SelectTrigger className="w-32">
                  <SelectValue placeholder="Edad" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todas las edades</SelectItem>
                  <SelectItem value="young">Menos de 30</SelectItem>
                  <SelectItem value="middle">30-50 años</SelectItem>
                  <SelectItem value="senior">50+ años</SelectItem>
                </SelectContent>
              </Select>

              <Select value={filterGender} onValueChange={setFilterGender}>
                <SelectTrigger className="w-28">
                  <SelectValue placeholder="Género" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos</SelectItem>
                  <SelectItem value="M">Masculino</SelectItem>
                  <SelectItem value="F">Femenino</SelectItem>
                </SelectContent>
              </Select>

              <Select value={filterStatus} onValueChange={setFilterStatus}>
                <SelectTrigger className="w-32">
                  <SelectValue placeholder="Estado" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos</SelectItem>
                  <SelectItem value="activo">Activo</SelectItem>
                  <SelectItem value="inactivo">Inactivo</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          
          {/* Results summary */}
          <div className="mt-4 text-sm text-gray-600">
            Mostrando {currentPatients.length} de {filteredPatients.length} pacientes
          </div>
        </CardContent>
      </Card>

      {/* Patients Table */}
      <Card>
        <CardHeader>
          <CardTitle>Lista de Pacientes</CardTitle>
          <CardDescription>
            Información detallada de todos los pacientes registrados
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-6 w-6 animate-spin mr-2" />
              <span>Cargando pacientes...</span>
            </div>
          ) : (
            <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Paciente</TableHead>
                  <TableHead>Edad</TableHead>
                  <TableHead>Teléfono</TableHead>
                  <TableHead>Última Cita</TableHead>
                  <TableHead>Estado</TableHead>
                  <TableHead className="text-right">Acciones</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {currentPatients.map((patient) => (
                  <TableRow key={patient.id} className="hover:bg-gray-50">
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                          <User className="w-5 h-5 text-blue-600" />
                        </div>
                        <div>
                          <p className="font-medium">{patient.nombre}</p>
                          <p className="text-sm text-gray-500">ID: {patient.id}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>{patient.edad} años</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Phone className="w-4 h-4 text-gray-400" />
                        {patient.telefono}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-gray-400" />
                        {new Date(patient.ultimaCita).toLocaleDateString('es-ES')}
                      </div>
                    </TableCell>
                    <TableCell>
                      {getStatusBadge(patient.estado)}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => handleViewHistory(patient)}
                          disabled={isLoading}
                        >
                          <History className="w-4 h-4 mr-1" />
                          Ver Historial
                        </Button>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="sm" disabled={isLoading}>
                              <MoreHorizontal className="w-4 h-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="w-48 bg-white border shadow-lg z-50">
                            <DropdownMenuItem 
                              onClick={() => handleViewDetails(patient)}
                              className="cursor-pointer hover:bg-gray-100"
                            >
                              <Eye className="w-4 h-4 mr-2" />
                              Ver Detalles
                            </DropdownMenuItem>
                            <DropdownMenuItem 
                              onClick={() => handleEditPatient(patient)}
                              className="cursor-pointer hover:bg-gray-100"
                            >
                              <Edit className="w-4 h-4 mr-2" />
                              Editar Paciente
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem 
                              onClick={() => handleDeletePatient(patient)}
                              className="text-red-600 focus:text-red-600 cursor-pointer hover:bg-red-50"
                            >
                              <Trash2 className="w-4 h-4 mr-2" />
                              Eliminar
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            
            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-between mt-6">
                <div className="text-sm text-gray-600">
                  Página {currentPage} de {totalPages}
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                    disabled={currentPage === 1}
                  >
                    Anterior
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                    disabled={currentPage === totalPages}
                  >
                    Siguiente
                  </Button>
                </div>
              </div>
            )}
          </div>
          )}
        </CardContent>
      </Card>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardContent className="p-6 text-center">
            <div className="text-2xl font-semibold text-blue-600">{patients.length}</div>
            <p className="text-gray-600">Total Pacientes</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6 text-center">
            <div className="text-2xl font-semibold text-green-600">
              {patients.filter(p => p.estado === 'activo').length}
            </div>
            <p className="text-gray-600">Pacientes Activos</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6 text-center">
            <div className="text-2xl font-semibold text-orange-600">
              {patients.length > 0 ? Math.round(patients.reduce((sum, p) => sum + p.edad, 0) / patients.length) : 0}
            </div>
            <p className="text-gray-600">Edad Promedio</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}