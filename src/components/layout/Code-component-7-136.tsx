import { Shield, Code, Heart } from 'lucide-react';
import hospinalLogo from 'figma:asset/69a1e97092dcf6bc71c800c227142a370b11ceb1.png';
import dentalLogo from 'figma:asset/9f1976fbdbe80c97c8cc08c6d3d8369c5f25c2c8.png';

export function Footer() {
  return (
    <footer className="bg-white border-t border-gray-200 mt-auto">
      {/* Medical Warning */}
      <div className="bg-amber-50 border-b border-amber-200 px-4 py-3">
        <div className="flex items-start gap-3 max-w-7xl mx-auto">
          <Shield className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-medium text-amber-800 mb-1">
              ⚠️ Aviso Médico Importante
            </p>
            <p className="text-xs text-amber-700 leading-relaxed">
              Este sistema está diseñado como herramienta de apoyo diagnóstico. Los resultados deben ser siempre validados por un profesional odontológico cualificado. No sustituye el criterio clínico profesional.
            </p>
          </div>
        </div>
      </div>

      {/* Main Footer */}
      <div className="px-4 py-6">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            
            {/* App Info */}
            <div className="lg:col-span-2">
              <div className="flex items-center gap-3 mb-4">
                <img src={dentalLogo} alt="Dental Vision AI" className="w-8 h-8" />
                <div>
                  <h3 className="font-semibold text-gray-900">Dental Vision AI - YOLOv12 System</h3>
                  <p className="text-sm text-gray-600">Sistema de detección automática de caries dentales</p>
                </div>
              </div>
              <p className="text-sm text-gray-600 mb-4">
                Sistema de detección automática de caries dentales usando YOLOv12 y Deep Learning, 
                diseñado para asistir en diagnósticos dentales tempranos con tecnología de inteligencia artificial avanzada.
              </p>
              <div className="flex flex-wrap gap-2">
                <span className="px-3 py-1 bg-blue-100 text-blue-800 text-xs rounded-full">YOLOv12</span>
                <span className="px-3 py-1 bg-green-100 text-green-800 text-xs rounded-full">Deep Learning</span>
                <span className="px-3 py-1 bg-purple-100 text-purple-800 text-xs rounded-full">IA Médica</span>
                <span className="px-3 py-1 bg-orange-100 text-orange-800 text-xs rounded-full">Diagnóstico Temprano</span>
              </div>
            </div>

            {/* Developer Info */}
            <div className="bg-gray-50 rounded-lg p-4">
              <div className="flex items-center gap-3 mb-3">
                <img src={hospinalLogo} alt="HospinalSystems" className="w-10 h-10" />
                <div>
                  <h4 className="font-semibold text-gray-900">HospinalSystems</h4>
                  <p className="text-xs text-gray-600">Tecnología Avanzada para Soluciones Innovadoras en IA</p>
                </div>
              </div>
              
              <div className="space-y-2 text-sm">
                <div className="flex items-center gap-2">
                  <Code className="w-4 h-4 text-blue-600" />
                  <span className="text-gray-700">Desarrollador:</span>
                </div>
                <div className="ml-6 space-y-1">
                  <p className="font-medium text-gray-900">Oscar David Hospinal R.</p>
                  <p className="text-xs text-gray-600">Master's Degree in Information Technology and Management</p>
                  <p className="text-xs text-blue-600">Creator & Developer</p>
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-gray-200">
                <div className="flex items-center gap-1 text-xs text-gray-500">
                  <span>Desarrollado con</span>
                  <Heart className="w-3 h-3 text-red-500" />
                  <span>para la comunidad odontológica</span>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Bar */}
          <div className="mt-8 pt-4 border-t border-gray-200 flex flex-col sm:flex-row justify-between items-center gap-4">
            <div className="flex items-center gap-4 text-sm text-gray-600">
              <span>© 2024 HospinalSystems. Todos los derechos reservados.</span>
            </div>
            <div className="flex items-center gap-4 text-sm">
              <span className="text-gray-500">Versión</span>
              <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded text-xs font-medium">v1.0.0</span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}