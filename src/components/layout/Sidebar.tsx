import { useState } from 'react';
import { Button } from '../ui/button';
import { 
  LayoutDashboard, 
  Users, 
  Calendar, 
  FileText, 
  Activity,
  Menu,
  X,
  Zap
} from 'lucide-react';
import dentalLogo from 'figma:asset/9f1976fbdbe80c97c8cc08c6d3d8369c5f25c2c8.png';
import { useCurrentPatient } from '../../contexts/CurrentPatientContext';

interface SidebarProps {
  currentPage: string;
  onPageChange: (page: string) => void;
  isMobileOpen: boolean;
  onMobileToggle: () => void;
}

const menuItems = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'pacientes', label: 'Pacientes', icon: Users },
  { id: 'citas', label: 'Citas', icon: Calendar },
  { id: 'analisis', label: 'Nuevo Análisis', icon: Activity },
  { id: 'reportes', label: 'Reportes', icon: FileText },
];

export function Sidebar({ currentPage, onPageChange, isMobileOpen, onMobileToggle }: SidebarProps) {
  const { currentPatient } = useCurrentPatient();
  return (
    <>
      {/* Mobile Overlay */}
      {isMobileOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={onMobileToggle}
        />
      )}
      
      {/* Sidebar */}
      <aside className={`
        fixed left-0 top-0 h-full w-64 bg-[#2D3748] text-white z-50 transform transition-transform duration-300 ease-in-out
        ${isMobileOpen ? 'translate-x-0' : '-translate-x-full'}
        lg:translate-x-0 lg:static lg:z-auto flex flex-col
      `}>
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-600 flex-shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="p-2 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-lg flex-shrink-0 shadow-lg">
              <img src={dentalLogo} alt="Dental Vision AI" className="w-6 h-6" />
            </div>
            <div className="min-w-0">
              <h1 className="font-semibold text-white truncate">Dental Vision AI Pro</h1>
              <p className="text-xs text-gray-300 truncate">Sistema Integral de Análisis Dental con IA</p>
            </div>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={onMobileToggle}
            className="lg:hidden text-white hover:bg-gray-700 flex-shrink-0"
          >
            <X className="w-5 h-5" />
          </Button>
        </div>

        {/* Navigation */}
        <nav className="p-4 space-y-2 flex-1 overflow-y-auto">
          {menuItems.map((item) => (
            <Button
              key={item.id}
              variant={currentPage === item.id ? "secondary" : "ghost"}
              className={`w-full justify-start gap-3 text-left transition-all duration-200 ${
                currentPage === item.id 
                  ? 'bg-blue-600 text-white hover:bg-blue-700 shadow-lg' 
                  : 'text-gray-300 hover:bg-gray-700 hover:text-white hover:shadow-md'
              }`}
              onClick={() => {
                onPageChange(item.id);
                if (window.innerWidth < 1024) {
                  onMobileToggle();
                }
              }}
            >
              <item.icon className="w-5 h-5 flex-shrink-0" />
              <span className="truncate">{item.label}</span>
            </Button>
          ))}
        </nav>

        {/* Current Patient Info */}
        <div className="p-4 border-t border-gray-600 flex-shrink-0">
          <div className="text-sm">
            <p className="text-gray-300 mb-1">Paciente Actual</p>
            {currentPatient ? (
              <>
                <p className="font-medium text-white">{currentPatient.nombre}</p>
                <p className="text-xs text-gray-400">
                  {currentPatient.edad ? `${currentPatient.edad} años` : 'Edad no especificada'} • ID: {currentPatient.id}
                </p>
                <p className="text-xs text-gray-400">
                  Tel: {currentPatient.telefono || 'No especificado'}
                </p>
                <p className="text-xs text-blue-300">Estado: {currentPatient.estado || 'Seleccionado para análisis'}</p>
              </>
            ) : (
              <>
                <p className="font-medium text-gray-400">Sin paciente seleccionado</p>
                <p className="text-xs text-gray-500">Selecciona un paciente en Nuevo Análisis</p>
              </>
            )}
          </div>
        </div>
      </aside>
    </>
  );
}