import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '../ui/dialog';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Calendar, Clock, Plus, Filter, ChevronLeft, ChevronRight, User, Phone, CheckCircle } from 'lucide-react';
import { mockAppointments, mockPatients } from '../../lib/mock-data';
import { Appointment, Patient } from '../../types';
import { patientService } from '../../services/patientService';

export function AppointmentManagement() {
  const [currentDate, setCurrentDate] = useState(new Date());
  // Setear fecha actual como 15 de septiembre 2025
  const [selectedDate, setSelectedDate] = useState('2025-09-15');
  const [filterStatus, setFilterStatus] = useState('all');
  const [patients, setPatients] = useState<Patient[]>([]);
  const [showNewAppointmentDialog, setShowNewAppointmentDialog] = useState(false);
  const [showDayPreviewDialog, setShowDayPreviewDialog] = useState(false);
  const [showConfirmationDialog, setShowConfirmationDialog] = useState(false);
  const [selectedAppointmentForConfirm, setSelectedAppointmentForConfirm] = useState<Appointment | null>(null);
  const [newAppointment, setNewAppointment] = useState({
    patientId: '',
    date: '',
    time: '',
    type: '',
    notes: ''
  });

  useEffect(() => {
    loadPatients();
  }, []);

  const loadPatients = async () => {
    setPatients(mockPatients);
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
        setPatients(mappedPatients);
      }
    } catch (error) {
      console.error('Error loading patients:', error);
    }
  };

  // Generate calendar days for current month
  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();
    
    const days = [];
    
    // Add empty cells for days before month starts
    for (let i = 0; i < startingDayOfWeek; i++) {
      days.push(null);
    }
    
    // Add days of the month
    for (let day = 1; day <= daysInMonth; day++) {
      days.push(new Date(year, month, day));
    }
    
    return days;
  };

  const days = getDaysInMonth(currentDate);
  const monthYear = currentDate.toLocaleDateString('es-ES', { month: 'long', year: 'numeric' });

  const navigateMonth = (direction: 'prev' | 'next') => {
    const newDate = new Date(currentDate);
    if (direction === 'prev') {
      newDate.setMonth(newDate.getMonth() - 1);
    } else {
      newDate.setMonth(newDate.getMonth() + 1);
    }
    setCurrentDate(newDate);
  };

  const getAppointmentsForDate = (date: string) => {
    return mockAppointments.filter(appointment => appointment.fecha === date);
  };

  const selectedDateAppointments = getAppointmentsForDate(selectedDate)
    .filter(app => filterStatus === 'all' || app.estado === filterStatus);

  const getStatusBadge = (estado: string) => {
    switch (estado) {
      case 'programada':
        return <Badge className="bg-blue-100 text-blue-800 hover:bg-blue-100">Programada</Badge>;
      case 'por realizar':
        return <Badge className="bg-orange-100 text-orange-800 hover:bg-orange-100">Por Realizar</Badge>;
      case 'completada':
        return <Badge className="bg-green-100 text-green-800 hover:bg-green-100">Completada</Badge>;
      case 'cancelada':
        return <Badge className="bg-red-100 text-red-800 hover:bg-red-100">Cancelada</Badge>;
      default:
        return <Badge variant="secondary">{estado}</Badge>;
    }
  };

  const getAppointmentCount = (date: Date) => {
    const dateStr = date.toISOString().split('T')[0];
    return getAppointmentsForDate(dateStr).length;
  };

  const isToday = (date: Date) => {
    const today = new Date();
    return date.toDateString() === today.toDateString();
  };

  const isSelected = (date: Date) => {
    return date.toISOString().split('T')[0] === selectedDate;
  };

  const handleCreateAppointment = () => {
    if (!newAppointment.patientId || !newAppointment.date || !newAppointment.time || !newAppointment.type) {
      alert('Por favor complete todos los campos obligatorios');
      return;
    }

    const selectedPatient = patients.find(p => p.id === newAppointment.patientId);
    if (!selectedPatient) {
      alert('Paciente no encontrado');
      return;
    }

    // Crear nueva cita (simulado)
    const newAppt: Appointment = {
      id: Date.now().toString(),
      pacienteId: newAppointment.patientId,
      pacienteNombre: selectedPatient.nombre,
      fecha: newAppointment.date,
      hora: newAppointment.time,
      tipo: newAppointment.type,
      estado: 'programada',
      descripcion: newAppointment.notes
    };

    // Agregar a la lista de citas (simulado)
    mockAppointments.push(newAppt);
    
    // Reset form
    setNewAppointment({
      patientId: '',
      date: '',
      time: '',
      type: '',
      notes: ''
    });
    
    setShowNewAppointmentDialog(false);
    
    alert(`✅ Cita creada exitosamente\n\nPaciente: ${selectedPatient.nombre}\nFecha: ${newAppointment.date}\nHora: ${newAppointment.time}\nTipo: ${newAppointment.type}`);
  };

  const handleDayClick = (date: Date) => {
    const dateStr = date.toISOString().split('T')[0];
    setSelectedDate(dateStr);
    setShowDayPreviewDialog(true);
  };

  const handleConfirmAppointment = (appointment: Appointment) => {
    setSelectedAppointmentForConfirm(appointment);
    setShowConfirmationDialog(true);
  };

  const confirmAppointment = () => {
    if (!selectedAppointmentForConfirm) return;

    // Actualizar estado de la cita
    const appointmentIndex = mockAppointments.findIndex(apt => apt.id === selectedAppointmentForConfirm.id);
    if (appointmentIndex !== -1) {
      mockAppointments[appointmentIndex].estado = 'por realizar';
    }

    setShowConfirmationDialog(false);
    setSelectedAppointmentForConfirm(null);
    
    alert(`✅ Cita confirmada exitosamente\n\nPaciente: ${selectedAppointmentForConfirm.pacienteNombre}\nEstado: Por Realizar\n\n🦷 El paciente está disponible para Análisis con IA`);
  };

  const cancelAppointment = () => {
    if (!selectedAppointmentForConfirm) return;

    // Actualizar estado de la cita
    const appointmentIndex = mockAppointments.findIndex(apt => apt.id === selectedAppointmentForConfirm.id);
    if (appointmentIndex !== -1) {
      mockAppointments[appointmentIndex].estado = 'cancelada';
    }

    setShowConfirmationDialog(false);
    setSelectedAppointmentForConfirm(null);
    
    alert(`❌ Cita cancelada\n\nPaciente: ${selectedAppointmentForConfirm.pacienteNombre}`);
  };

  // Obtener fecha actual formateada
  const getCurrentDateFormatted = () => {
    const today = new Date(2025, 8, 15); // 15 de septiembre 2025 (mes 8 = septiembre)
    return today.toLocaleDateString('es-ES', { 
      weekday: 'long', 
      day: 'numeric', 
      month: 'long' 
    });
  };

  return (
    <div className="p-6 space-y-6 bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Gestión de Citas</h1>
          <p className="text-gray-600">Programa, gestiona y controla todas las citas médicas</p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" className="flex items-center gap-2">
            <Filter className="w-4 h-4" />
            Filtros
          </Button>
          <Dialog open={showNewAppointmentDialog} onOpenChange={setShowNewAppointmentDialog}>
            <DialogTrigger asChild>
              <Button className="bg-blue-600 hover:bg-blue-700 flex items-center gap-2">
                <Plus className="w-4 h-4" />
                Nueva Cita
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md bg-white border border-gray-200 shadow-xl">
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2 text-blue-600 font-semibold">
                  <Calendar className="h-6 w-6" />
                  Programar Nueva Cita
                </DialogTitle>
                <DialogDescription>
                  Complete los datos para agendar una nueva cita médica
                </DialogDescription>
              </DialogHeader>
              
              <div className="space-y-4 mt-4">
                <div>
                  <Label htmlFor="patient">Paciente *</Label>
                  <Select value={newAppointment.patientId} onValueChange={(value) => 
                    setNewAppointment(prev => ({ ...prev, patientId: value }))
                  }>
                    <SelectTrigger>
                      <SelectValue placeholder="Seleccionar paciente" />
                    </SelectTrigger>
                    <SelectContent className="max-h-60 overflow-y-auto z-50 bg-white border shadow-lg">
                      {patients.map(patient => (
                        <SelectItem key={patient.id} value={patient.id}>
                          {patient.nombre} - {patient.edad} años
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label htmlFor="date">Fecha *</Label>
                    <Input
                      id="date"
                      type="date"
                      value={newAppointment.date}
                      onChange={(e) => setNewAppointment(prev => ({ ...prev, date: e.target.value }))}
                      min={new Date().toISOString().split('T')[0]}
                    />
                  </div>
                  <div>
                    <Label htmlFor="time">Hora *</Label>
                    <Input
                      id="time"
                      type="time"
                      value={newAppointment.time}
                      onChange={(e) => setNewAppointment(prev => ({ ...prev, time: e.target.value }))}
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="type">Tipo de Consulta *</Label>
                  <Select value={newAppointment.type} onValueChange={(value) => 
                    setNewAppointment(prev => ({ ...prev, type: value }))
                  }>
                    <SelectTrigger>
                      <SelectValue placeholder="Seleccionar tipo" />
                    </SelectTrigger>
                    <SelectContent className="z-50 bg-white border shadow-lg">
                      <SelectItem value="Consulta general">Consulta General</SelectItem>
                      <SelectItem value="Limpieza dental">Limpieza Dental</SelectItem>
                      <SelectItem value="Revisión">Revisión</SelectItem>
                      <SelectItem value="Análisis con IA">Análisis con IA</SelectItem>
                      <SelectItem value="Emergencia">Emergencia</SelectItem>
                      <SelectItem value="Control">Control</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="notes">Observaciones</Label>
                  <Input
                    id="notes"
                    placeholder="Notas adicionales sobre la cita"
                    value={newAppointment.notes}
                    onChange={(e) => setNewAppointment(prev => ({ ...prev, notes: e.target.value }))}
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 mt-6">
                <Button
                  variant="outline"
                  onClick={() => setShowNewAppointmentDialog(false)}
                >
                  Cancelar
                </Button>
                <Button
                  onClick={handleCreateAppointment}
                  className="bg-blue-600 hover:bg-blue-700"
                >
                  <CheckCircle className="w-4 h-4 mr-2" />
                  Crear Cita
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Calendar */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="capitalize">{monthYear}</CardTitle>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" onClick={() => navigateMonth('prev')}>
                    <ChevronLeft className="w-4 h-4" />
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => navigateMonth('next')}>
                    <ChevronRight className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {/* Calendar Header */}
              <div className="grid grid-cols-7 gap-1 mb-2">
                {['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'].map(day => (
                  <div key={day} className="p-2 text-center text-sm font-medium text-gray-600">
                    {day}
                  </div>
                ))}
              </div>
              
              {/* Calendar Grid */}
              <div className="grid grid-cols-7 gap-1">
                {days.map((day, index) => (
                  <div key={index} className="min-h-[80px] p-1">
                    {day && (
                      <div
                        onClick={() => handleDayClick(day)}
                        className={`
                          w-full h-full p-2 rounded-lg cursor-pointer transition-colors
                          ${isToday(day) ? 'bg-blue-100 border-2 border-blue-500' : 'hover:bg-gray-100'}
                          ${isSelected(day) ? 'bg-blue-50 border-2 border-blue-300' : ''}
                        `}
                      >
                        <div className="font-medium text-sm">{day.getDate()}</div>
                        {getAppointmentCount(day) > 0 && (
                          <div className="mt-1">
                            <div className="text-xs bg-blue-600 text-white rounded px-1 py-0.5 inline-block">
                              {getAppointmentCount(day)} citas
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar with appointments */}
        <div className="space-y-6">
          {/* Date selector and filters */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="w-5 h-5" />
                {getCurrentDateFormatted()}
              </CardTitle>
              <div className="flex gap-2">
                <Button
                  variant={filterStatus === 'all' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setFilterStatus('all')}
                >
                  Todas
                </Button>
                <Button
                  variant={filterStatus === 'programada' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setFilterStatus('programada')}
                >
                  Pendientes
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {selectedDateAppointments.length === 0 ? (
                  <p className="text-gray-500 text-center py-4">No hay citas para esta fecha</p>
                ) : (
                  selectedDateAppointments.map((appointment) => (
                    <div key={appointment.id} className="p-3 bg-gray-50 rounded-lg space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Clock className="w-4 h-4 text-gray-400" />
                          <span className="font-medium">{appointment.hora}</span>
                        </div>
                        {getStatusBadge(appointment.estado)}
                      </div>
                      <div>
                        <p className="font-medium">{appointment.pacienteNombre}</p>
                        <p className="text-sm text-gray-600">{appointment.tipo}</p>
                        {appointment.descripcion && (
                          <p className="text-sm text-gray-500 mt-1">{appointment.descripcion}</p>
                        )}
                      </div>
                      {appointment.estado === 'programada' && (
                        <div className="flex gap-2 pt-2">
                          <Button 
                            size="sm" 
                            variant="outline" 
                            className="flex-1 text-green-600 hover:bg-green-50"
                            onClick={() => handleConfirmAppointment(appointment)}
                          >
                            ✓ Confirmar
                          </Button>
                          <Button 
                            size="sm" 
                            variant="outline" 
                            className="flex-1 text-red-600 hover:bg-red-50"
                            onClick={() => {
                              setSelectedAppointmentForConfirm(appointment);
                              cancelAppointment();
                            }}
                          >
                            ✗ Cancelar
                          </Button>
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>

          {/* Quick Actions */}
          <Card>
            <CardHeader>
              <CardTitle>Acciones Rápidas</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button className="w-full justify-start gap-2 bg-blue-600 hover:bg-blue-700">
                <Plus className="w-4 h-4" />
                Agendar Nueva Cita
              </Button>
              <Button variant="outline" className="w-full justify-start gap-2 text-green-600 hover:text-green-700">
                <span className="text-lg">✓</span>
                Confirmar
              </Button>
              <Button variant="outline" className="w-full justify-start gap-2 text-orange-600 hover:text-orange-700">
                <span className="text-lg">📋</span>
                Enviar Recordatorio
              </Button>
              <Button variant="outline" className="w-full justify-start gap-2 text-purple-600 hover:text-purple-700">
                <span className="text-lg">📊</span>
                Ver Estadísticas
              </Button>
            </CardContent>
          </Card>

          {/* Today's Summary */}
          <Card>
            <CardHeader>
              <CardTitle>Resumen del Día</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-600">Completadas</span>
                  <span className="font-medium text-green-600">
                    {mockAppointments.filter(a => a.estado === 'completada').length}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Pendientes</span>
                  <span className="font-medium text-blue-600">
                    {mockAppointments.filter(a => a.estado === 'programada').length}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Urgentes</span>
                  <span className="font-medium text-red-600">2</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Day Preview Dialog */}
      <Dialog open={showDayPreviewDialog} onOpenChange={setShowDayPreviewDialog}>
        <DialogContent className="sm:max-w-md bg-white border border-gray-200 shadow-xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-blue-600 font-semibold">
              <Calendar className="h-6 w-6" />
              Citas del día {new Date(selectedDate).toLocaleDateString('es-ES')}
            </DialogTitle>
            <DialogDescription>
              Vista previa de las citas programadas para esta fecha
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-3 mt-4">
            {selectedDateAppointments.length === 0 ? (
              <p className="text-gray-500 text-center py-4">No hay citas programadas</p>
            ) : (
              selectedDateAppointments.map((appointment) => (
                <div key={appointment.id} className="p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <Clock className="w-4 h-4 text-gray-400" />
                      <span className="font-medium">{appointment.hora}</span>
                    </div>
                    {getStatusBadge(appointment.estado)}
                  </div>
                  <p className="font-medium">{appointment.pacienteNombre}</p>
                  <p className="text-sm text-gray-600">{appointment.tipo}</p>
                </div>
              ))
            )}
          </div>

          <div className="flex justify-end mt-6">
            <Button onClick={() => setShowDayPreviewDialog(false)}>
              Cerrar
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Confirmation Dialog */}
      <Dialog open={showConfirmationDialog} onOpenChange={setShowConfirmationDialog}>
        <DialogContent className="sm:max-w-md bg-white border border-gray-200 shadow-xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-green-600 font-semibold">
              <CheckCircle className="h-6 w-6" />
              Confirmar Cita
            </DialogTitle>
            <DialogDescription asChild>
              <div className="space-y-3 text-gray-700">
                <div className="text-sm">¿Está seguro de que desea confirmar esta cita?</div>
                {selectedAppointmentForConfirm && (
                  <div className="bg-blue-50 p-3 rounded-md space-y-1 text-sm">
                    <div><strong>Paciente:</strong> {selectedAppointmentForConfirm.pacienteNombre}</div>
                    <div><strong>Fecha:</strong> {selectedAppointmentForConfirm.fecha}</div>
                    <div><strong>Hora:</strong> {selectedAppointmentForConfirm.hora}</div>
                    <div><strong>Tipo:</strong> {selectedAppointmentForConfirm.tipo}</div>
                  </div>
                )}
                <div className="text-xs text-orange-600 font-medium">
                  ⚠️ Al confirmar, el paciente estará disponible para Análisis con IA
                </div>
              </div>
            </DialogDescription>
          </DialogHeader>
          
          <div className="flex justify-end gap-3 mt-6">
            <Button
              variant="outline"
              onClick={() => setShowConfirmationDialog(false)}
            >
              Cancelar
            </Button>
            <Button
              onClick={confirmAppointment}
              className="bg-green-600 hover:bg-green-700"
            >
              <CheckCircle className="w-4 h-4 mr-2" />
              Confirmar Cita
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}