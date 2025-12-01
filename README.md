
# Dental Vision AI - Frontend

Sistema profesional de gestión dental con análisis de imágenes mediante inteligencia artificial. Desarrollado en React 18 + TypeScript con diseño responsive y componentes accesibles.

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
- **URL**: https://dental-vision-ai-backend.onrender.com
- **Endpoints**: Pacientes, Análisis, Reportes, Sistema
- **Autenticación**: JWT con credenciales admin/admin123

### Modelo AI (HuggingFace)
- **Integración**: YOLOv12 para detección dental automatizada
- **Análisis**: Detección de caries y condiciones dentales
- **Formato**: Acepta imágenes JPG, PNG, WEBP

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

## Scripts Disponibles

```bash
# Desarrollo
npm run dev              # Servidor de desarrollo (puerto 3000)
npm run build            # Build optimizado para producción
npm run preview          # Preview del build de producción
npm run lint             # Verificación de tipos TypeScript
npm run type-check       # Verificación completa de tipos
npm run clean            # Limpiar archivos de build
```

## Despliegue en DigitalOcean

Este proyecto está configurado para despliegue automático en DigitalOcean App Platform:

1. **Build Command**: `npm run build`
2. **Output Directory**: `build/`
3. **Node.js Version**: 18+
4. **Variables de Entorno**: Configuradas en `.env.production`

### Configuración de DigitalOcean

- **Tipo**: Static Site
- **Build Phase**: Node.js buildpack
- **Comando de Build**: `npm run build`
- **Directorio de Salida**: `build`
- **CDN**: Habilitado automáticamente

## Variables de Entorno

Copia `.env.example` a `.env` y configura las variables necesarias:

```bash
cp .env.example .env
```

Variables principales:
- `VITE_API_BASE_URL`: URL del backend API
- `VITE_NODE_ENV`: Entorno de ejecución
- `VITE_DEBUG`: Modo debug para desarrollo

## Desarrollo Local

1. **Instalar dependencias**: `npm install`
2. **Configurar variables**: Copiar `.env.example` a `.env`
3. **Iniciar desarrollo**: `npm run dev`
4. **Acceder**: http://localhost:3000
5. **Login**: admin / admin123

## Arquitectura

### Frontend Stack
- **React 18**: Librería principal
- **TypeScript**: Tipado estático
- **Vite**: Build tool y dev server
- **Tailwind CSS**: Framework de estilos
- **shadcn/ui**: Componentes base accesibles

### Estructura de Servicios
- **API Client**: Cliente HTTP centralizado
- **Services**: Abstracción de endpoints
- **Types**: Definiciones TypeScript
- **Utils**: Utilidades compartidas

## Estado del Proyecto

**Estado**: Producción
**Última actualización**: Enero 2025
**Compatibilidad**: Modern browsers, ES2020+
![Banner Hospinal Systems](https://github.com/user-attachments/assets/29e14a8a-b367-41e2-bf80-90b7c7af86b1)
