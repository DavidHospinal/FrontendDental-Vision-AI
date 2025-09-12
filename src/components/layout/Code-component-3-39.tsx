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
  Tooth
} from 'lucide-react';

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
        fixed left-0 top-0 h-full w-64 bg-[#2D3748] text-white z-50 transform transition-transform duration-300
        ${isMobileOpen ? 'translate-x-0' : '-translate-x-full'}
        lg:translate-x-0 lg:static lg:z-auto
      `}>
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-600">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-600 rounded-lg">
              <Tooth className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-lg font-semibold">Dental Vision AI Pro</h1>
              <p className="text-xs text-gray-300">Sistema Integral de Análisis Dental con IA</p>
            </div>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={onMobileToggle}
            className="lg:hidden text-white hover:bg-gray-700"
          >
            <X className="w-5 h-5" />
          </Button>
        </div>

        {/* Navigation */}
        <nav className="p-4 space-y-2">
          {menuItems.map((item) => (
            <Button
              key={item.id}
              variant={currentPage === item.id ? "secondary" : "ghost"}
              className={`w-full justify-start gap-3 text-left ${
                currentPage === item.id 
                  ? 'bg-blue-600 text-white hover:bg-blue-700' 
                  : 'text-gray-300 hover:bg-gray-700 hover:text-white'
              }`}
              onClick={() => {
                onPageChange(item.id);
                onMobileToggle();
              }}
            >
              <item.icon className="w-5 h-5" />
              {item.label}
            </Button>
          ))}
        </nav>

        {/* Current Patient Info */}
        <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-gray-600">
          <div className="text-sm">
            <p className="text-gray-300 mb-1">Paciente Actual</p>
            <p className="font-medium">María González</p>
            <p className="text-xs text-gray-400">32 años • IP: 2024-156</p>
            <p className="text-xs text-gray-400">Última visita: 19/09/2024</p>
            <p className="text-xs text-blue-300">Estado: En consulta</p>
          </div>
        </div>
      </aside>
    </>
  );
}