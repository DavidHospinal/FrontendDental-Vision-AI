export interface Patient {
  id: string;
  nombre: string;
  edad: number;
  telefono: string;
  ultimaCita: string;
  genero: 'M' | 'F';
  estado: 'activo' | 'inactivo';
}

export interface Appointment {
  id: string;
  pacienteId: string;
  pacienteNombre: string;
  fecha: string;
  hora: string;
  tipo: string;
  estado: 'programada' | 'completada' | 'cancelada';
  descripcion?: string;
}

export interface Analysis {
  id: string;
  pacienteId: string;
  pacienteNombre: string;
  fecha: string;
  imagenUrl?: string;
  confianza: number;
  resultado: string;
  dientesDetectados: number;
  cariesDectectadas: number;
}

export interface Report {
  id: string;
  pacienteId: string;
  pacienteNombre: string;
  fecha: string;
  tipo: 'analisis' | 'diagnostico' | 'tratamiento';
  archivo: string;
}

export interface User {
  id: string;
  nombre: string;
  email: string;
  rol: 'doctor' | 'asistente';
}