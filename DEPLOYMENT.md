# Guía de Deployment - DigitalOcean App Platform

## Configuración de DigitalOcean

### Configuración Actual
Basado en la configuración mostrada, tu aplicación está configurada como:

- **Nombre**: frontenddental-vision-ai
- **Tipo**: Static Site
- **Repositorio**: https://github.com/DavidHospinal/FrontendDental-Vision-AI
- **Rama**: master
- **Datacenter**: ATL1 (Atlanta)

### Configuración Recomendada

#### Build Settings
```
Build Command: npm run build
Output Directory: build
Node.js Version: 18+ (Auto-detectado)
```

#### Variables de Entorno
Configura estas variables en DigitalOcean App Platform:

```env
VITE_API_BASE_URL=https://dental-vision-ai-backend.onrender.com
VITE_NODE_ENV=production
VITE_APP_NAME=Dental Vision AI
VITE_APP_VERSION=1.0.0
VITE_DEBUG=false
VITE_LOG_LEVEL=error
```

## Preparación del Repositorio

### Archivos Críticos Generados

1. **`.env.production`** - Variables de entorno para producción
2. **`.env.example`** - Plantilla de variables de entorno
3. **`vite.config.ts`** - Configuración optimizada para static site
4. **`package.json`** - Scripts de build actualizados
5. **`.gitignore`** - Archivos a ignorar en el repositorio
6. **`public/_redirects`** - Configuración SPA routing
7. **`public/robots.txt`** - SEO básico

### Scripts de Build

```bash
# Build para producción (usado por DigitalOcean)
npm run build

# Build con verificación de tipos (desarrollo)
npm run build:with-types

# Desarrollo local
npm run dev

# Verificación de tipos
npm run type-check

# Linting y formato
npm run lint
npm run format
```

## Proceso de Deployment

### 1. Preparación Local

```bash
# Verificar que el build funciona localmente
npm run build

# Verificar que no hay errores críticos
npm run lint

# Opcional: Verificar tipos (puede tener warnings)
npm run type-check
```

### 2. Commit y Push

```bash
git add .
git commit -m "Configurar deployment para DigitalOcean App Platform"
git push origin master
```

### 3. Deployment Automático

DigitalOcean detectará los cambios y iniciará el deployment automáticamente.

## Verificación Post-Deployment

### URLs de Verificación

1. **Frontend**: `https://frontenddental-vision-ai.ondigitalocean.app`
2. **Backend API**: `https://dental-vision-ai-backend.onrender.com`

### Checklist de Funcionamiento

- [ ] La aplicación carga correctamente
- [ ] El login funciona (admin/admin123)
- [ ] La API se conecta al backend
- [ ] Las rutas SPA funcionan (gracias a `_redirects`)
- [ ] Los assets se cargan correctamente
- [ ] El análisis de imágenes funciona

## Configuración de Custom Domain (Opcional)

Si deseas usar un dominio personalizado:

1. Ir a Settings > Domains en DigitalOcean App Platform
2. Agregar tu dominio personalizado
3. Configurar los registros DNS según las instrucciones

## Troubleshooting

### Problemas Comunes

1. **Build Failures**
   - Verificar que `npm run build` funcione localmente
   - Revisar las variables de entorno en DigitalOcean

2. **API Connection Issues**
   - Verificar que `VITE_API_BASE_URL` esté configurada correctamente
   - Confirmar que el backend en Render esté funcionando

3. **Routing Issues**
   - Verificar que `public/_redirects` esté presente en el build
   - Confirmar que todas las rutas SPA redirijan a `/index.html`

### Logs de Deployment

Para revisar los logs de deployment:
1. Ir a la pestaña "Runtime Logs" en DigitalOcean App Platform
2. Revisar los logs de build y deployment

## Arquitectura de Deployment

```
GitHub Repository
       ↓
DigitalOcean App Platform
       ↓
Build Process (npm run build)
       ↓
Static Files (build/)
       ↓
CDN Distribution
       ↓
Users
```

## Performance

### Optimizaciones Aplicadas

1. **Code Splitting**: Separación automática de vendors y chunks
2. **Minificación**: ESBuild para optimización
3. **Asset Optimization**: Compresión de imágenes y assets
4. **CDN**: DigitalOcean CDN automático para static sites

### Métricas Esperadas

- **Build Time**: ~30-40 segundos
- **Bundle Size**: ~1.7MB total (comprimido)
- **Load Time**: <3 segundos en conexión estándar

## Mantenimiento

### Actualizaciones

1. Hacer cambios en el código
2. Commit y push a la rama `master`
3. DigitalOcean rebuilds automáticamente
4. Verificar funcionamiento

### Monitoreo

- Usar las métricas de DigitalOcean App Platform
- Configurar alertas para downtime (opcional)
- Revisar logs de errores periódicamente

## Costos

- **Static Site**: $0/mes (dentro del tier gratuito)
- **Bandwidth**: Incluido hasta 100GB/mes
- **Build Time**: Incluido

## Siguiente Pasos

1. Confirmar que el deployment en DigitalOcean fue exitoso
2. Probar todas las funcionalidades en la URL de producción
3. Configurar dominio personalizado si es necesario
4. Configurar monitoreo y alertas