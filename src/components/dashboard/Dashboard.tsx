import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { MetricCard } from './MetricCard';
import { Users, Activity, Calendar, FileText, TrendingUp, Clock, AlertTriangle, Sparkles, Brain } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line } from 'recharts';
import { mockStats, monthlyStats } from '../../lib/mock-data';
import { Button } from '../ui/button';
import { useEffect, useState } from 'react';
import { systemService } from '../../services/systemService';
import type { SystemStatistics } from '../../types/api';

const COLORS = ['#10B981', '#EF4444'];

const healthData = [
  { name: 'Dientes Sanos', value: 85, color: '#10B981' },
  { name: 'Caries', value: 15, color: '#EF4444' }
];

const recentActivities = [
  { id: 1, type: 'analisis', paciente: 'María González', tiempo: 'Hace 2 min', estado: 'completado' },
  { id: 2, type: 'cita', paciente: 'Carlos López', tiempo: 'Hace 15 min', estado: 'programada' },
  { id: 3, type: 'reporte', paciente: 'Ana Martínez', tiempo: 'Hace 1 hora', estado: 'generado' },
  { id: 4, type: 'analisis', paciente: 'Roberto Sánchez', tiempo: 'Hace 2 horas', estado: 'en_proceso' }
];

interface DashboardProps {
  onPageChange?: (page: string) => void;
}

export function Dashboard({ onPageChange }: DashboardProps) {
  const [isVisible, setIsVisible] = useState(false);
  const [aiStatus, setAiStatus] = useState('analyzing');
  const [stats, setStats] = useState<SystemStatistics | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    setIsVisible(true);
    loadSystemStatistics();
    
    // Simulate AI status changes
    const interval = setInterval(() => {
      setAiStatus(prev => {
        const statuses = ['analyzing', 'ready', 'processing'];
        const currentIndex = statuses.indexOf(prev);
        return statuses[(currentIndex + 1) % statuses.length];
      });
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  const loadSystemStatistics = async () => {
    try {
      setIsLoading(true);
      const response = await systemService.getSystemStatistics();
      if (response.success && response.data) {
        setStats(response.data);
      } else {
        console.warn('Failed to load system statistics, using mock data');
        setStats({
          patients: { total: mockStats.totalPacientes, new_this_month: 12 },
          analyses: { total: 156, this_month: mockStats.analisisHoy },
          appointments: { scheduled: 23, completed: 89 },
          reports: { generated: 45, this_month: 12 }
        });
      }
    } catch (error) {
      console.error('Error loading system statistics:', error);
      // Fallback to mock data
      setStats({
        patients: { total: mockStats.totalPacientes, new_this_month: 12 },
        analyses: { total: 156, this_month: mockStats.analisisHoy },
        appointments: { scheduled: 23, completed: 89 },
        reports: { generated: 45, this_month: 12 }
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleQuickAction = (action: string) => {
    if (onPageChange) {
      switch (action) {
        case 'nuevo-paciente':
          onPageChange('pacientes');
          break;
        case 'agendar-cita':
          onPageChange('citas');
          break;
        case 'nuevo-analisis':
          onPageChange('analisis');
          break;
        case 'generar-reporte':
          onPageChange('reportes');
          break;
      }
    }
  };

  const getAiStatusInfo = () => {
    switch (aiStatus) {
      case 'analyzing':
        return { text: 'IA Analizando', color: 'text-blue-600', bgColor: 'bg-blue-100' };
      case 'ready':
        return { text: 'IA Lista', color: 'text-green-600', bgColor: 'bg-green-100' };
      case 'processing':
        return { text: 'IA Procesando', color: 'text-orange-600', bgColor: 'bg-orange-100' };
      default:
        return { text: 'IA Lista', color: 'text-green-600', bgColor: 'bg-green-100' };
    }
  };

  const aiStatusInfo = getAiStatusInfo();

  return (
    <div className="p-4 lg:p-6 space-y-6 bg-gray-50 min-h-screen">
      {/* Animated Header */}
      <div className={`transition-all duration-1000 ${isVisible ? 'animate-slide-up' : 'opacity-0'}`}>
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <h1 className="text-xl lg:text-2xl font-semibold text-gray-900 flex items-center gap-3">
              <div className="p-2 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-lg animate-pulse-glow">
                <Activity className="w-6 h-6 text-white" />
              </div>
              Dashboard
            </h1>
            <p className="text-gray-600 text-sm lg:text-base mt-1">Resumen general del sistema de análisis dental</p>
          </div>
          
          {/* AI Status Indicator */}
          <div className={`flex items-center gap-3 px-4 py-2 rounded-full ${aiStatusInfo.bgColor} animate-float`}>
            <Brain className={`w-5 h-5 ${aiStatusInfo.color} animate-pulse`} />
            <span className={`font-medium ${aiStatusInfo.color}`}>{aiStatusInfo.text}</span>
            <Sparkles className={`w-4 h-4 ${aiStatusInfo.color} animate-spin-slow`} />
          </div>
        </div>
      </div>

      {/* Animated Metrics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
        <div className={`transition-all duration-1000 animate-scale-in ${isVisible ? '' : 'opacity-0'}`}>
          <MetricCard
            title="Pacientes Total"
            value={isLoading ? "..." : stats?.patients.total || mockStats.totalPacientes}
            subtitle={isLoading ? "Cargando..." : `+${stats?.patients.new_this_month || 12} este mes`}
            icon={Users}
            color="blue"
            trend="+8% vs mes anterior"
          />
        </div>
        <div className={`transition-all duration-1000 animate-scale-in animation-delay-200 ${isVisible ? '' : 'opacity-0'}`}>
          <MetricCard
            title="Análisis Este Mes"
            value={isLoading ? "..." : stats?.analyses.this_month || mockStats.analisisHoy}
            subtitle={isLoading ? "Cargando..." : `Total: ${stats?.analyses.total || 156}`}
            icon={Activity}
            color="green"
            trend="+15% vs mes anterior"
          />
        </div>
        <div className={`transition-all duration-1000 animate-scale-in animation-delay-300 ${isVisible ? '' : 'opacity-0'}`}>
          <MetricCard
            title="Citas Programadas"
            value={isLoading ? "..." : stats?.appointments.scheduled || 23}
            subtitle={isLoading ? "Cargando..." : `Completadas: ${stats?.appointments.completed || 89}`}
            icon={Calendar}
            color="orange"
          />
        </div>
        <div className={`transition-all duration-1000 animate-scale-in animation-delay-400 ${isVisible ? '' : 'opacity-0'}`}>
          <MetricCard
            title="Reportes Generados"
            value={isLoading ? "..." : stats?.reports.generated || 45}
            subtitle={isLoading ? "Cargando..." : `${stats?.reports.this_month || 12} este mes`}
            icon={FileText}
            color="purple"
          />
        </div>
      </div>

      {/* Animated Charts Section */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Monthly Statistics Chart */}
        <Card className={`transition-all duration-1000 animate-slide-up animation-delay-500 hover:shadow-lg transform hover:-translate-y-1 ${isVisible ? '' : 'opacity-0'}`}>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <div className="p-1 bg-blue-100 rounded">
                <BarChart className="w-4 h-4 text-blue-600" />
              </div>
              Estadísticas Mensuales
            </CardTitle>
            <CardDescription>Análisis y citas por mes</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={monthlyStats}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="mes" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="analisis" fill="#3B82F6" name="Análisis" />
                <Bar dataKey="citas" fill="#10B981" name="Citas" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Analysis and Trends */}
        <Card className={`transition-all duration-1000 animate-slide-up animation-delay-600 hover:shadow-lg transform hover:-translate-y-1 ${isVisible ? '' : 'opacity-0'}`}>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <div className="p-1 bg-green-100 rounded">
                <PieChart className="w-4 h-4 text-green-600" />
              </div>
              Análisis y Tendencias
            </CardTitle>
            <CardDescription>Distribución de salud dental</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              {/* Pie Chart */}
              <div className="h-40">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={healthData}
                      cx="50%"
                      cy="50%"
                      innerRadius={40}
                      outerRadius={60}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {healthData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              
              {/* Legend */}
              <div className="flex justify-center gap-4">
                {healthData.map((item, index) => (
                  <div key={index} className="flex items-center gap-2">
                    <div 
                      className="w-3 h-3 rounded-full animate-pulse"
                      style={{ backgroundColor: item.color }}
                    />
                    <span className="text-sm text-gray-600">{item.name} ({item.value}%)</span>
                  </div>
                ))}
              </div>

              {/* Trend Line */}
              <div className="mt-4">
                <h4 className="text-sm font-medium mb-2">Tendencia Salud Dental (6 meses)</h4>
                <ResponsiveContainer width="100%" height={80}>
                  <LineChart data={[
                    { mes: 'Abr', salud: 75 },
                    { mes: 'May', salud: 76 },
                    { mes: 'Jun', salud: 78 },
                    { mes: 'Jul', salud: 77 },
                    { mes: 'Ago', salud: 79 },
                    { mes: 'Sep', salud: 78 }
                  ]}>
                    <XAxis dataKey="mes" axisLine={false} tickLine={false} />
                    <Line type="monotone" dataKey="salud" stroke="#3B82F6" strokeWidth={2} dot={false} />
                    <Tooltip />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Activities */}
      <Card className={`transition-all duration-1000 animate-slide-up animation-delay-700 hover:shadow-lg ${isVisible ? '' : 'opacity-0'}`}>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="p-1 bg-purple-100 rounded">
                <Clock className="w-4 h-4 text-purple-600" />
              </div>
              <div>
                <CardTitle>Actividad Reciente</CardTitle>
                <CardDescription>Últimas acciones en el sistema</CardDescription>
              </div>
            </div>
            <Button variant="outline" size="sm" className="hover:bg-blue-50 hover:border-blue-300 transition-colors">
              Ver todas
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {recentActivities.map((activity, index) => (
              <div key={activity.id} className={`flex items-center gap-4 p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-all duration-200 animate-fade-in`} style={{ animationDelay: `${800 + index * 100}ms` }}>
                <div className="flex-shrink-0">
                  {activity.type === 'analisis' && <Activity className="w-5 h-5 text-blue-600 animate-pulse" />}
                  {activity.type === 'cita' && <Calendar className="w-5 h-5 text-green-600 animate-pulse" />}
                  {activity.type === 'reporte' && <FileText className="w-5 h-5 text-purple-600 animate-pulse" />}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium truncate">{activity.paciente}</p>
                  <p className="text-sm text-gray-600 capitalize">{activity.type} {activity.estado}</p>
                </div>
                <div className="text-sm text-gray-500 flex items-center gap-1">
                  <Clock className="w-4 h-4" />
                  <span className="hidden sm:inline">{activity.tiempo}</span>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Quick Actions */}
      <Card className={`transition-all duration-1000 animate-slide-up animation-delay-800 hover:shadow-lg ${isVisible ? '' : 'opacity-0'}`}>
        <CardHeader>
          <div className="flex items-center gap-2">
            <div className="p-1 bg-indigo-100 rounded">
              <Sparkles className="w-4 h-4 text-indigo-600" />
            </div>
            <div>
              <CardTitle>Accesos Rápidos</CardTitle>
              <CardDescription>Funciones principales del sistema</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <Button 
              variant="outline" 
              className="h-20 flex-col gap-2 hover:bg-blue-50 hover:border-blue-300 transition-all duration-200 transform hover:scale-105 hover:shadow-md animate-float"
              onClick={() => handleQuickAction('nuevo-paciente')}
            >
              <Users className="w-6 h-6 text-blue-600" />
              <span className="text-sm">Nuevo Paciente</span>
            </Button>
            <Button 
              variant="outline" 
              className="h-20 flex-col gap-2 hover:bg-green-50 hover:border-green-300 transition-all duration-200 transform hover:scale-105 hover:shadow-md animate-float animation-delay-200"
              onClick={() => handleQuickAction('agendar-cita')}
            >
              <Calendar className="w-6 h-6 text-green-600" />
              <span className="text-sm">Agendar Cita</span>
            </Button>
            <Button 
              variant="outline" 
              className="h-20 flex-col gap-2 hover:bg-purple-50 hover:border-purple-300 transition-all duration-200 transform hover:scale-105 hover:shadow-md animate-float animation-delay-300"
              onClick={() => handleQuickAction('nuevo-analisis')}
            >
              <Activity className="w-6 h-6 text-purple-600" />
              <span className="text-sm">Nuevo Análisis</span>
            </Button>
            <Button 
              variant="outline" 
              className="h-20 flex-col gap-2 hover:bg-orange-50 hover:border-orange-300 transition-all duration-200 transform hover:scale-105 hover:shadow-md animate-float animation-delay-400"
              onClick={() => handleQuickAction('generar-reporte')}
            >
              <FileText className="w-6 h-6 text-orange-600" />
              <span className="text-sm">Generar Reporte</span>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}