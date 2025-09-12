
# Frontend Dental Vision AI

Sistema de gestión dental profesional desarrollado en React con Tailwind CSS para análisis de imágenes dentales usando inteligencia artificial.

## Características

- **Dashboard Interactivo**: Métricas en tiempo real y estadísticas de pacientes
- **Gestión de Pacientes**: CRUD completo con búsqueda avanzada
- **Análisis AI**: Integración con YOLOv12 para detección de caries
- **Gestión de Citas**: Sistema completo de appointments
- **Reportes PDF**: Generación automática de reportes profesionales
- **Responsive Design**: Mobile-first con Tailwind CSS

## Tecnologías

- **React 18** con TypeScript
- **Vite** como build tool
- **Tailwind CSS** para estilos
- **Radix UI** para componentes accesibles
- **Recharts** para gráficos
- **Lucide React** para iconos

## APIs Integradas

### Backend Principal (Render)
- **URL**: https://backenddental-vision-ai.onrender.com
- **Endpoints**: Pacientes, Citas, Reportes, Estadísticas

### Modelo AI (HuggingFace)
- **URL**: https://davidhosp-dental-vision-yolo12.hf.space
- **Endpoint**: `/api/v1/analysis`
- **Funcionalidad**: Análisis dental con YOLOv12

## Instalación

```bash
# Instalar dependencias
npm install

# Iniciar desarrollo
npm run dev

# Construir para producción
npm run build
```

## Estructura del Proyecto

```
src/
├── components/          # Componentes React
│   ├── analysis/       # Componentes de análisis dental
│   ├── appointments/   # Gestión de citas
│   ├── auth/          # Autenticación y login
│   ├── dashboard/     # Dashboard principal
│   ├── layout/        # Layout y navegación
│   ├── patients/      # Gestión de pacientes
│   ├── reports/       # Gestión de reportes
│   └── ui/           # Componentes base UI
├── services/          # Clientes API y servicios
├── config/           # Configuración API
├── types/            # Tipos TypeScript
└── utils/            # Utilidades generales
```

## Servicios API Disponibles

- **patientService**: Gestión completa de pacientes
- **analysisService**: Análisis AI de imágenes dentales
- **reportService**: Generación y descarga de reportes
- **systemService**: Estadísticas y estado del sistema

## Desarrollo

- Servidor de desarrollo: `npm run dev`
- Build de producción: `npm run build`
- Servidor local: http://localhost:3000