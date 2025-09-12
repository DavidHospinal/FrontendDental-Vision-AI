import { Button } from '../ui/button';
import { Avatar, AvatarFallback } from '../ui/avatar';
import { Menu, Bell, Search } from 'lucide-react';
import { Input } from '../ui/input';

interface HeaderProps {
  onMobileMenuToggle: () => void;
  currentUser: { nombre: string; rol: string };
}

export function Header({ onMobileMenuToggle, currentUser }: HeaderProps) {
  return (
    <header className="bg-white border-b border-gray-200 px-4 py-3 flex items-center justify-between sticky top-0 z-30 shadow-sm">
      {/* Left section */}
      <div className="flex items-center gap-4">
        <Button
          variant="ghost"
          size="sm"
          onClick={onMobileMenuToggle}
          className="lg:hidden hover:bg-gray-100"
        >
          <Menu className="w-5 h-5" />
        </Button>
        
        <div className="hidden md:flex items-center gap-2 max-w-md">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <Input 
              placeholder="Buscar pacientes, citas..."
              className="pl-10 bg-gray-50 border-gray-200 focus:border-blue-500 focus:ring-blue-500/20 w-80"
            />
          </div>
        </div>
      </div>

      {/* Right section */}
      <div className="flex items-center gap-2 lg:gap-4">
        {/* Mobile search button */}
        <Button variant="ghost" size="sm" className="md:hidden">
          <Search className="w-5 h-5" />
        </Button>
        
        <Button variant="ghost" size="sm" className="relative">
          <Bell className="w-5 h-5" />
          <span className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs">
            3
          </span>
        </Button>
        
        <div className="flex items-center gap-3">
          <Avatar className="w-8 h-8">
            <AvatarFallback className="bg-blue-600 text-white text-sm">
              {currentUser.nombre.split(' ').map(n => n[0]).join('')}
            </AvatarFallback>
          </Avatar>
          <div className="hidden sm:block">
            <p className="font-medium text-sm">{currentUser.nombre}</p>
            <p className="text-xs text-gray-500 capitalize">{currentUser.rol}</p>
          </div>
        </div>
      </div>
    </header>
  );
}