import { Patient, Appointment, Analysis, Report } from '../types';

export const mockPatients: Patient[] = [
  {
    id: '1',
    nombre: 'María González',
    edad: 32,
    telefono: '+34 912 345 678',
    ultimaCita: '2024-09-10',
    genero: 'F',
    estado: 'activo'
  },
  {
    id: '2',
    nombre: 'Carlos López',
    edad: 45,
    telefono: '+34 987 654 321',
    ultimaCita: '2024-09-08',
    genero: 'M',
    estado: 'activo'
  },
  {
    id: '3',
    nombre: 'Ana Martínez',
    edad: 28,
    telefono: '+34 654 321 987',
    ultimaCita: '2024-09-06',
    genero: 'F',
    estado: 'activo'
  },
  {
    id: '4',
    nombre: 'Roberto Sánchez',
    edad: 38,
    telefono: '+34 789 456 123',
    ultimaCita: '2024-09-05',
    genero: 'M',
    estado: 'activo'
  },
  {
    id: '5',
    nombre: 'Laura Fernández',
    edad: 52,
    telefono: '+34 456 789 012',
    ultimaCita: '2024-09-03',
    genero: 'F',
    estado: 'inactivo'
  }
];

export const mockAppointments: Appointment[] = [
  {
    id: '1',
    pacienteId: '1',
    pacienteNombre: 'María González',
    fecha: '2024-09-12',
    hora: '09:00',
    tipo: 'Limpieza dental',
    estado: 'por realizar',
    descripcion: 'Limpieza dental rutinaria'
  },
  {
    id: '2',
    pacienteId: '2',
    pacienteNombre: 'Carlos López',
    fecha: '2024-09-12',
    hora: '10:30',
    tipo: 'Revisión general',
    estado: 'por realizar'
  },
  {
    id: '3',
    pacienteId: '3',
    pacienteNombre: 'Ana Martínez',
    fecha: '2024-09-12',
    hora: '14:30',
    tipo: 'Consulta general',
    estado: 'completada'
  },
  {
    id: '4',
    pacienteId: '4',
    pacienteNombre: 'Roberto Sánchez',
    fecha: '2024-09-12',
    hora: '16:00',
    tipo: 'Confirmación',
    estado: 'por realizar'
  },
  {
    id: '5',
    pacienteId: '5',
    pacienteNombre: 'Laura Fernández',
    fecha: '2024-09-12',
    hora: '17:30',
    tipo: 'Emergencia',
    estado: 'cancelada'
  },
  {
    id: '6',
    pacienteId: '1',
    pacienteNombre: 'María González',
    fecha: '2025-09-15',
    hora: '14:30',
    tipo: 'Análisis con IA',
    estado: 'programada',
    descripcion: 'Análisis dental con inteligencia artificial'
  }
];

export const mockAnalyses: Analysis[] = [
  {
    id: '1',
    pacienteId: '1',
    pacienteNombre: 'María González',
    fecha: '2024-09-10',
    confianza: 92.3,
    resultado: 'Detección de 2 caries detectadas con 92% de confianza',
    dientesDetectados: 14,
    cariesDectectadas: 2
  },
  {
    id: '2',
    pacienteId: '2',
    pacienteNombre: 'Carlos López',
    fecha: '2024-09-08',
    confianza: 85.7,
    resultado: 'Salud dental óptima',
    dientesDetectados: 16,
    cariesDectectadas: 0
  },
  {
    id: '3',
    pacienteId: '3',
    pacienteNombre: 'Ana Martínez',
    fecha: '2024-09-06',
    confianza: 78.5,
    resultado: '1 carie detectada, requiere atención',
    dientesDetectados: 15,
    cariesDectectadas: 1
  }
];

export const mockReports: Report[] = [
  {
    id: '1',
    pacienteId: '1',
    pacienteNombre: 'María González',
    fecha: '2024-09-10',
    tipo: 'analisis',
    archivo: 'reporte_maria_092024.pdf'
  },
  {
    id: '2',
    pacienteId: '2',
    pacienteNombre: 'Carlos López',
    fecha: '2024-09-08',
    tipo: 'diagnostico',
    archivo: 'diagnostico_carlos_092024.pdf'
  },
  {
    id: '3',
    pacienteId: '3',
    pacienteNombre: 'Ana Martínez',
    fecha: '2024-09-06',
    tipo: 'tratamiento',
    archivo: 'tratamiento_ana_092024.pdf'
  }
];

export const mockStats = {
  totalPacientes: 156,
  analisisHoy: 23,
  saludPromedio: 78,
  casosUrgentes: 7,
  citasPendientes: 8,
  reportesGenerados: 42
};

export const monthlyStats = [
  { mes: 'Ene', analisis: 45, citas: 120 },
  { mes: 'Feb', analisis: 52, citas: 135 },
  { mes: 'Mar', analisis: 48, citas: 128 },
  { mes: 'Abr', analisis: 61, citas: 142 },
  { mes: 'May', analisis: 55, citas: 138 },
  { mes: 'Jun', analisis: 67, citas: 155 },
  { mes: 'Jul', analisis: 59, citas: 147 },
  { mes: 'Ago', analisis: 73, citas: 168 },
  { mes: 'Sep', analisis: 23, citas: 89 }
];