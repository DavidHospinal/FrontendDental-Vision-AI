import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Calendar, Clock, Plus, Filter, ChevronLeft, ChevronRight, User, Phone } from 'lucide-react';
import { mockAppointments } from '../../lib/mock-data';
import { Appointment } from '../../types';

export function AppointmentManagement() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [filterStatus, setFilterStatus] = useState('all');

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
          <Button className="bg-blue-600 hover:bg-blue-700 flex items-center gap-2">
            <Plus className="w-4 h-4" />
            Nueva Cita
          </Button>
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
                        onClick={() => setSelectedDate(day.toISOString().split('T')[0])}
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
                {new Date(selectedDate).toLocaleDateString('es-ES', { 
                  weekday: 'long', 
                  day: 'numeric', 
                  month: 'long' 
                })}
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
                      <div className="flex gap-2 pt-2">
                        <Button size="sm" variant="outline" className="flex-1">
                          ✓ Confirmar
                        </Button>
                        <Button size="sm" variant="outline" className="flex-1">
                          ✗ Cancelar
                        </Button>
                      </div>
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
    </div>
  );
}