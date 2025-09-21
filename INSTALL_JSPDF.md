# Instalación de jsPDF para PDF Profesionales

## Comando de Instalación

Ejecuta este comando en la terminal dentro del directorio `frontend-dental-vision-ai`:

```bash
npm install jspdf
```

## Verificar Instalación

Después de la instalación, verifica que se haya agregado a `package.json`:

```json
{
  "dependencies": {
    "jspdf": "^2.5.1"
  }
}
```

## Funcionalidad

Una vez instalado jsPDF, el sistema podrá generar PDFs profesionales con:

- ✅ Header azul profesional
- ✅ Secciones organizadas 
- ✅ Información del paciente
- ✅ Resultados detallados
- ✅ Mapa dental FDI
- ✅ Recomendaciones clínicas
- ✅ Aviso médico
- ✅ Footer profesional

## Si el comando no funciona

Si hay problemas con la instalación, intenta:

```bash
# Limpiar cache de npm
npm cache clean --force

# Reinstalar dependencias
rm -rf node_modules package-lock.json
npm install
npm install jspdf
```

## Solución de Problemas localStorage

Si aparecen errores de "QuotaExceeded":

1. Haz clic en el botón " Limpiar Almacenamiento y Recargar" que aparece automáticamente
2. O ve al módulo Reportes → Gestión de Almacenamiento → Limpiar análisis antiguos
3. O abre DevTools (F12) → Application → Storage → Clear storage

## Verificar Funcionamiento

Después de instalar jsPDF:

1. Selecciona un paciente en Nuevo Análisis
2. Sube una imagen dental
3. Realiza el análisis
4. Haz clic en "Generar Vista Previa"
5. En el modal, haz clic en "Descargar"
6. Debe descargarse un PDF profesional (no un archivo TXT)