import { useState } from 'react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Tooth } from 'lucide-react';

interface LoginFormProps {
  onLogin: (usuario: string) => void;
}

export function LoginForm({ onLogin }: LoginFormProps) {
  const [usuario, setUsuario] = useState('');
  const [mensaje, setMensaje] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (usuario.trim()) {
      setMensaje(`Bienvenido ${usuario}`);
      setTimeout(() => {
        onLogin(usuario);
      }, 1500);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-white flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="flex justify-center mb-4">
            <div className="p-3 bg-blue-600 rounded-full">
              <Tooth className="w-8 h-8 text-white" />
            </div>
          </div>
          <CardTitle className="text-2xl">Dental Vision AI Pro</CardTitle>
          <CardDescription>
            Sistema Integral de Análisis Dental con IA
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="usuario">Usuario</Label>
              <Input
                id="usuario"
                type="text"
                placeholder="Ingrese su usuario"
                value={usuario}
                onChange={(e) => setUsuario(e.target.value)}
                className="bg-gray-50"
                required
              />
            </div>
            
            {mensaje && (
              <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
                <p className="text-green-800 text-center">{mensaje}</p>
              </div>
            )}
            
            <Button 
              type="submit" 
              className="w-full bg-blue-600 hover:bg-blue-700"
              disabled={!usuario.trim()}
            >
              Entrar
            </Button>
          </form>
          
          <div className="mt-6 text-center text-sm text-gray-500">
            <p>Acceso seguro para profesionales médicos</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}