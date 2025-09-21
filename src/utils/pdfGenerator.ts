/**
 * Professional PDF Generator for Dental Reports
 * Uses jsPDF for client-side PDF generation with professional styling
 */

export interface PDFReportData {
  patientName: string;
  patientAge?: number;
  patientPhone?: string;
  analysisDate: string;
  results: {
    dientesDetectados?: number;
    cariesDetectadas?: number;
    confianza?: number;
    recomendaciones?: string[];
    fdi?: Array<{ diente: number; estado: string }>;
  };
  imageUrl?: string;
}

export class ProfessionalPDFGenerator {
  
  static async generateDentalReport(data: PDFReportData): Promise<Blob> {
    try {
      // Dynamic import of jsPDF to avoid bundle size issues
      const { jsPDF } = await import('jspdf');
      
      // Create new PDF document
      const doc = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4'
      });

      // Document dimensions
      const pageWidth = doc.internal.pageSize.getWidth();
      const pageHeight = doc.internal.pageSize.getHeight();
      const margin = 20;
      let currentY = margin;

      // Colors
      const primaryBlue = '#2563eb';
      const lightBlue = '#dbeafe';
      const darkGray = '#374151';
      const lightGray = '#f3f4f6';

      // Header with logo area
      doc.setFillColor(primaryBlue);
      doc.rect(0, 0, pageWidth, 40, 'F');
      
      // Title
      doc.setTextColor(255, 255, 255);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(24);
      doc.text('DENTAL VISION AI', margin, 25);
      
      doc.setFontSize(12);
      doc.setFont('helvetica', 'normal');
      doc.text('Reporte Profesional de Análisis Dental', margin, 32);

      currentY = 50;

      // Patient Information Section
      doc.setFillColor(lightBlue);
      doc.rect(margin, currentY, pageWidth - 2 * margin, 35, 'F');
      
      doc.setTextColor(darkGray);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(14);
      doc.text('INFORMACIÓN DEL PACIENTE', margin + 5, currentY + 10);
      
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(11);
      doc.text(`Nombre: ${data.patientName}`, margin + 5, currentY + 18);
      doc.text(`Edad: ${data.patientAge || 'No especificada'}`, margin + 5, currentY + 25);
      doc.text(`Teléfono: ${data.patientPhone || 'No especificado'}`, margin + 5, currentY + 32);

      currentY += 45;

      // Analysis Date
      doc.text(`Fecha del análisis: ${new Date(data.analysisDate).toLocaleDateString('es-ES')}`, margin, currentY);
      currentY += 15;

      // Results Section
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(14);
      doc.text('RESULTADOS DEL ANÁLISIS', margin, currentY);
      currentY += 10;

      // Results table background
      doc.setFillColor(lightGray);
      doc.rect(margin, currentY, pageWidth - 2 * margin, 50, 'F');

      // Results content
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(11);
      doc.setTextColor(darkGray);
      
      const dientesDetectados = data.results.dientesDetectados || 0;
      const cariesDetectadas = data.results.cariesDetectadas || 0;
      const dientesSanos = dientesDetectados - cariesDetectadas;
      const confianza = ((data.results.confianza || 0) * 100).toFixed(1);

      doc.text(`Total de dientes detectados: ${dientesDetectados}`, margin + 5, currentY + 10);
      doc.text(`Dientes sanos: ${dientesSanos}`, margin + 5, currentY + 18);
      doc.text(`Caries detectadas: ${cariesDetectadas}`, margin + 5, currentY + 26);
      doc.text(`Confianza del análisis: ${confianza}%`, margin + 5, currentY + 34);

      // Status indicator
      if (cariesDetectadas === 0) {
        doc.setTextColor(0, 150, 0);
        doc.text('✓ Estado: SALUDABLE', margin + 5, currentY + 42);
      } else {
        doc.setTextColor(220, 53, 69);
        doc.text('⚠ Estado: REQUIERE ATENCIÓN', margin + 5, currentY + 42);
      }

      currentY += 65;

      // FDI Chart if available
      if (data.results.fdi && data.results.fdi.length > 0) {
        doc.setTextColor(darkGray);
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(14);
        doc.text('MAPA DENTAL FDI', margin, currentY);
        currentY += 10;

        // Simple FDI representation
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(10);
        data.results.fdi.forEach((item, index) => {
          const color = item.estado === 'caries' ? '#dc3545' : '#28a745';
          doc.setTextColor(color);
          doc.text(`Diente ${item.diente}: ${item.estado.toUpperCase()}`, margin + (index % 4) * 40, currentY + Math.floor(index / 4) * 8);
        });
        currentY += Math.ceil(data.results.fdi.length / 4) * 8 + 10;
      }

      // Recommendations Section
      if (data.results.recomendaciones && data.results.recomendaciones.length > 0) {
        doc.setTextColor(darkGray);
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(14);
        doc.text('RECOMENDACIONES CLÍNICAS', margin, currentY);
        currentY += 10;

        doc.setFont('helvetica', 'normal');
        doc.setFontSize(11);
        data.results.recomendaciones.forEach((rec, index) => {
          // Check if we need a new page
          if (currentY > pageHeight - 30) {
            doc.addPage();
            currentY = margin;
          }
          doc.text(`${index + 1}. ${rec}`, margin + 5, currentY);
          currentY += 8;
        });
      } else {
        // Default recommendations
        doc.setTextColor(darkGray);
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(14);
        doc.text('RECOMENDACIONES CLÍNICAS', margin, currentY);
        currentY += 10;

        doc.setFont('helvetica', 'normal');
        doc.setFontSize(11);
        const defaultRecs = [
          'Mantener una rutina de higiene oral adecuada',
          'Usar hilo dental diariamente',
          'Realizar controles dentales regulares cada 6 meses',
          'Consultar con un odontólogo para evaluación profesional'
        ];
        
        defaultRecs.forEach((rec, index) => {
          doc.text(`${index + 1}. ${rec}`, margin + 5, currentY);
          currentY += 8;
        });
      }

      currentY += 15;

      // Medical Disclaimer
      doc.setFillColor('#fff3cd');
      doc.rect(margin, currentY, pageWidth - 2 * margin, 25, 'F');
      doc.setTextColor('#856404');
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10);
      doc.text('AVISO MÉDICO IMPORTANTE', margin + 5, currentY + 8);
      doc.setFont('helvetica', 'normal');
      doc.text('Este reporte es generado por inteligencia artificial y debe ser validado', margin + 5, currentY + 15);
      doc.text('por un profesional odontológico cualificado para diagnóstico definitivo.', margin + 5, currentY + 20);

      currentY += 35;

      // Footer
      doc.setTextColor(128, 128, 128);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      doc.text(`Generado por Dental Vision AI - ${new Date().toLocaleString('es-ES')}`, margin, pageHeight - 10);
      doc.text('Sistema YOLOv12 para Análisis Dental Automatizado', pageWidth - margin - 80, pageHeight - 10);

      // Convert to blob
      const pdfBlob = doc.output('blob');
      return pdfBlob;
      
    } catch (error) {
      console.error('Error generating PDF:', error);
      throw new Error('Failed to generate professional PDF');
    }
  }

  static async downloadPDF(data: PDFReportData, filename?: string): Promise<void> {
    try {
      const pdfBlob = await this.generateDentalReport(data);
      
      // Create download link
      const url = URL.createObjectURL(pdfBlob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename || `reporte_dental_${data.patientName.replace(/\s/g, '_')}_${new Date().toISOString().split('T')[0]}.pdf`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      
    } catch (error) {
      console.error('Error downloading PDF:', error);
      throw error;
    }
  }
}