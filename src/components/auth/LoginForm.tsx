import { useState, useEffect } from 'react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '../ui/dialog';
import { Activity, Sparkles, Heart, Shield, Zap, CheckCircle, Stethoscope } from 'lucide-react';
import dentalLogo from 'figma:asset/9f1976fbdbe80c97c8cc08c6d3d8369c5f25c2c8.png';
import hospinalLogo from 'figma:asset/69a1e97092dcf6bc71c800c227142a370b11ceb1.png';

interface LoginFormProps {
  onLogin: (usuario: string) => void;
}

export function LoginForm({ onLogin }: LoginFormProps) {
  const [usuario, setUsuario] = useState('');
  const [mensaje, setMensaje] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [currentIcon, setCurrentIcon] = useState(0);
  const [showWelcomeDialog, setShowWelcomeDialog] = useState(false);
  const [doctorName, setDoctorName] = useState('');

  const icons = [Activity, Sparkles, Heart, Shield, Zap];
  const welcomeMessages = [
    '¡Bienvenido Doctor!',
    'Tecnología de vanguardia',
    'Cuidando sonrisas',
    'Análisis de precisión',
    'IA Dental Avanzada'
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentIcon(prev => (prev + 1) % icons.length);
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (usuario.trim()) {
      setIsLoading(true);
      setDoctorName(usuario.trim());
      setMensaje(`Bienvenido Dr. ${usuario}`);
      
      // Simulate loading
      await new Promise(resolve => setTimeout(resolve, 1500));
      setIsLoading(false);
      setShowWelcomeDialog(true);
    }
  };

  const handleWelcomeComplete = () => {
    setShowWelcomeDialog(false);
    onLogin(doctorName);
  };

  const CurrentIcon = icons[currentIcon];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-blue-100 flex items-center justify-center p-4 relative overflow-hidden">
      {/* Animated Background Elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-blue-200 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-pulse"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-purple-200 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-pulse animation-delay-2000"></div>
        <div className="absolute top-40 left-1/2 w-60 h-60 bg-pink-200 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-pulse animation-delay-4000"></div>
      </div>

      {/* Floating Icons */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-20 left-20 animate-bounce animation-delay-1000">
          <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center">
            <Activity className="w-4 h-4 text-white" />
          </div>
        </div>
        <div className="absolute top-32 right-32 animate-bounce animation-delay-2000">
          <div className="w-6 h-6 bg-green-500 rounded-full flex items-center justify-center">
            <Heart className="w-3 h-3 text-white" />
          </div>
        </div>
        <div className="absolute bottom-32 left-32 animate-bounce animation-delay-3000">
          <div className="w-10 h-10 bg-purple-500 rounded-full flex items-center justify-center">
            <Shield className="w-5 h-5 text-white" />
          </div>
        </div>
        <div className="absolute bottom-20 right-20 animate-bounce">
          <div className="w-7 h-7 bg-orange-500 rounded-full flex items-center justify-center">
            <Sparkles className="w-4 h-4 text-white" />
          </div>
        </div>
      </div>

      <div className="w-full max-w-4xl grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
        {/* Left Column - Branding */}
        <div className="hidden lg:block space-y-6">
          <div className="text-center space-y-4">
            <img src={dentalLogo} alt="Dental Vision AI" className="w-24 h-24 mx-auto animate-pulse" />
            <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-transparent">
              Dental Vision AI
            </h1>
            <p className="text-xl text-gray-600">YOLOv12 System</p>
            <p className="text-gray-500 max-w-md mx-auto">
              Sistema de detección automática de caries dentales usando Deep Learning 
              para asistir en diagnósticos tempranos
            </p>
          </div>
          
          {/* Developer Credit */}
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 shadow-lg">
            <div className="flex items-center gap-4 mb-4">
              <img src={hospinalLogo} alt="HospinalSystems" className="w-12 h-12" />
              <div>
                <h3 className="font-semibold text-gray-900">HospinalSystems</h3>
                <p className="text-sm text-gray-600">Tecnología Avanzada para Soluciones Innovadoras en IA</p>
              </div>
            </div>
            <div className="text-sm text-gray-700 space-y-1">
              <p><strong>Desarrollador:</strong> Oscar David Hospinal R.</p>
              <p><strong>Título:</strong> Master's Degree in Information Technology and Management</p>
              <p><strong>Rol:</strong> Creator & Developer</p>
            </div>
          </div>
        </div>

        {/* Right Column - Login Form */}
        <Card className="w-full relative z-10 shadow-2xl border-0 bg-white/90 backdrop-blur-sm">
          <CardHeader className="text-center pb-6">
            {/* Animated Logo */}
            <div className="flex justify-center mb-6">
              <div className="relative">
                <div className="p-4 bg-gradient-to-r from-blue-600 to-cyan-600 rounded-2xl shadow-lg transform transition-all duration-500 hover:scale-110">
                  <img src={dentalLogo} alt="Dental Vision AI" className="w-10 h-10" />
                </div>
                <div className="absolute inset-0 bg-gradient-to-r from-blue-600 to-cyan-600 rounded-2xl animate-ping opacity-20"></div>
              </div>
            </div>

            {/* Title with Animation */}
            <div className="space-y-2">
              <CardTitle className="text-2xl bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent animate-pulse">
                Dental Vision AI Pro
              </CardTitle>
              <CardDescription className="text-gray-600 animate-fade-in">
                Sistema Integral de Análisis Dental con IA
              </CardDescription>
              <p className="text-sm font-medium text-blue-600 animate-bounce animation-delay-1000">
                {welcomeMessages[currentIcon]}
              </p>
            </div>
          </CardHeader>

          <CardContent>
            {/* Medical Warning */}
            <div className="mb-6 p-4 bg-amber-50 border border-amber-200 rounded-lg">
              <div className="flex items-start gap-2">
                <Shield className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs font-medium text-amber-800 mb-1">⚠️ Aviso Médico:</p>
                  <p className="text-xs text-amber-700 leading-relaxed">
                    Herramienta de apoyo diagnóstico. Los resultados deben ser validados por un profesional odontológico cualificado.
                  </p>
                </div>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="usuario" className="text-gray-700">Nombre del Doctor</Label>
                <Input
                  id="usuario"
                  type="text"
                  placeholder="Ingrese su primer nombre para ingresar al sistema"
                  value={usuario}
                  onChange={(e) => setUsuario(e.target.value)}
                  className="bg-gray-50/80 border-gray-200 focus:border-blue-500 focus:ring-blue-500/20 transition-all duration-200"
                  disabled={isLoading}
                  required
                />
                <p className="text-xs text-gray-500 mt-1">
                  💡 Ingrese su primer nombre para acceder al sistema
                </p>
              </div>
              
              {mensaje && !isLoading && (
                <div className="p-4 bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200 rounded-lg animate-fade-in">
                  <p className="text-green-800 text-center font-medium">{mensaje}</p>
                </div>
              )}

              {isLoading && (
                <div className="p-4 bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-lg">
                  <div className="flex items-center justify-center space-x-3">
                    <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
                    <p className="text-blue-800 font-medium">Iniciando sesión...</p>
                  </div>
                </div>
              )}
              
              <Button 
                type="submit" 
                className="w-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white shadow-lg transform transition-all duration-200 hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
                disabled={!usuario.trim() || isLoading}
              >
                {isLoading ? (
                  <div className="flex items-center space-x-2">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    <span>Accediendo...</span>
                  </div>
                ) : (
                  'Entrar'
                )}
              </Button>
            </form>
            
            <div className="mt-6 text-center">
              <div className="flex items-center justify-center space-x-2 text-sm text-gray-500">
                <Shield className="w-4 h-4" />
                <p>Acceso seguro para profesionales médicos</p>
              </div>
              <div className="mt-2 flex items-center justify-center space-x-4 text-xs text-gray-400">
                <span className="flex items-center space-x-1">
                  <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                  <span>Sistema Activo</span>
                </span>
                <span className="flex items-center space-x-1">
                  <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse animation-delay-1000"></div>
                  <span>IA Lista</span>
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Welcome Animation for Doctor */}
      <div className="absolute bottom-10 right-10 hidden lg:block">
        <div className="relative">
          <div className="w-20 h-20 bg-white rounded-full shadow-lg flex items-center justify-center animate-bounce">
            <div className="text-2xl">👨‍⚕️</div>
          </div>
          <div className="absolute -top-8 left-1/2 transform -translate-x-1/2 bg-white px-3 py-1 rounded-full shadow-md text-sm font-medium text-gray-700 animate-pulse">
            ¡Hola Doctor!
          </div>
        </div>
      </div>

      {/* Dental Animation */}
      <div className="absolute top-10 left-10 hidden lg:block">
        <div className="relative">
          <div className="w-16 h-16 bg-white rounded-full shadow-lg flex items-center justify-center animate-spin-slow">
            <div className="text-xl">🦷</div>
          </div>
          <div className="absolute inset-0 border-2 border-blue-300 rounded-full animate-ping opacity-30"></div>
        </div>
      </div>

      {/* Welcome Dialog */}
      <Dialog open={showWelcomeDialog} onOpenChange={() => {}}>
        <DialogContent className="sm:max-w-md bg-white border border-gray-200 shadow-xl">
          <DialogHeader className="text-center">
            <div className="flex justify-center mb-4">
              <div className="p-3 bg-gradient-to-r from-green-500 to-emerald-500 rounded-full">
                <CheckCircle className="h-8 w-8 text-white" />
              </div>
            </div>
            <DialogTitle className="text-xl font-semibold text-gray-900">
              Bienvenido al Sistema Dental Vision AI
            </DialogTitle>
            <DialogDescription asChild>
              <div className="space-y-3 text-gray-700">
                <div className="flex items-center justify-center gap-2 text-lg font-medium text-blue-600">
                  <Stethoscope className="h-5 w-5" />
                  <span>Dr. {doctorName}</span>
                </div>
                <div className="text-sm">
                  Sistema iniciado correctamente. Todas las funcionalidades están disponibles.
                </div>
                <div className="bg-blue-50 p-3 rounded-md space-y-1 text-sm">
                  <div><strong>🦷 Análisis Dental:</strong> Disponible</div>
                  <div><strong>👥 Gestión de Pacientes:</strong> Activa</div>
                  <div><strong>📊 Reportes:</strong> Funcionando</div>
                  <div><strong>🤖 IA YOLOv12:</strong> Conectada</div>
                </div>
              </div>
            </DialogDescription>
          </DialogHeader>
          <div className="flex justify-center mt-6">
            <Button
              onClick={handleWelcomeComplete}
              className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white px-8"
            >
              Continuar al Sistema
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}