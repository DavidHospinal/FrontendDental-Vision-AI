import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { MetricCard } from './MetricCard';
import { Users, Activity, Calendar, FileText, TrendingUp, Clock, AlertTriangle } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line } from 'recharts';
import { mockStats, monthlyStats } from '../../lib/mock-data';
import { Button } from '../ui/button';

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

export function Dashboard() {
  return (
    <div className="p-6 space-y-6 bg-gray-50 min-h-screen">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-semibold text-gray-900">Dashboard</h1>
        <p className="text-gray-600">Resumen general del sistema de análisis dental</p>
      </div>

      {/* Metrics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <MetricCard
          title="Pacientes Total"
          value={mockStats.totalPacientes}
          subtitle="+12 este mes"
          icon={Users}
          color="blue"
          trend="+8% vs mes anterior"
        />
        <MetricCard
          title="Análisis Hoy"
          value={mockStats.analisisHoy}
          subtitle="Promedio diario"
          icon={Activity}
          color="green"
          trend="+15% vs ayer"
        />
        <MetricCard
          title="Salud Promedio"
          value={`${mockStats.saludPromedio}%`}
          subtitle="2% vs mes anterior"
          icon={TrendingUp}
          color="orange"
        />
        <MetricCard
          title="Casos Urgentes"
          value={mockStats.casosUrgentes}
          subtitle="Requieren atención"
          icon={AlertTriangle}
          color="purple"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Monthly Statistics Chart */}
        <Card>
          <CardHeader>
            <CardTitle>Estadísticas Mensuales</CardTitle>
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
        <Card>
          <CardHeader>
            <CardTitle>Análisis y Tendencias</CardTitle>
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
                      className="w-3 h-3 rounded-full"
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
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Actividad Reciente</CardTitle>
              <CardDescription>Últimas acciones en el sistema</CardDescription>
            </div>
            <Button variant="outline" size="sm">Ver todas</Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {recentActivities.map((activity) => (
              <div key={activity.id} className="flex items-center gap-4 p-3 bg-gray-50 rounded-lg">
                <div className="flex-shrink-0">
                  {activity.type === 'analisis' && <Activity className="w-5 h-5 text-blue-600" />}
                  {activity.type === 'cita' && <Calendar className="w-5 h-5 text-green-600" />}
                  {activity.type === 'reporte' && <FileText className="w-5 h-5 text-purple-600" />}
                </div>
                <div className="flex-1">
                  <p className="font-medium">{activity.paciente}</p>
                  <p className="text-sm text-gray-600 capitalize">{activity.type} {activity.estado}</p>
                </div>
                <div className="text-sm text-gray-500 flex items-center gap-1">
                  <Clock className="w-4 h-4" />
                  {activity.tiempo}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Accesos Rápidos</CardTitle>
          <CardDescription>Funciones principales del sistema</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Button variant="outline" className="h-20 flex-col gap-2">
              <Users className="w-6 h-6" />
              Nuevo Paciente
            </Button>
            <Button variant="outline" className="h-20 flex-col gap-2">
              <Calendar className="w-6 h-6" />
              Agendar Cita
            </Button>
            <Button variant="outline" className="h-20 flex-col gap-2">
              <Activity className="w-6 h-6" />
              Nuevo Análisis
            </Button>
            <Button variant="outline" className="h-20 flex-col gap-2">
              <FileText className="w-6 h-6" />
              Generar Reporte
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}