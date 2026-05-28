'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { AlertCircle, Loader2 } from 'lucide-react';
import { loginSchema } from '@/lib/validations/auth';

// ✅ CORREGIDO: Rutas reales según tu estructura
const REDIRECT_POR_ROL: Record<string, string> = {
  cajero: '/ventas',
  bodeguero: '/productos/nuevo',
  gerente_sucursal: '/inventario',
  gerente_general: '/',  // Dashboard raíz
  super_admin: '/',      // Dashboard raíz
};

export function LoginForm() {
  const [email, setEmail] = useState('');
  const [contrasena, setContrasena] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const result = loginSchema.safeParse({ email, contrasena });
      if (!result.success) {
        const errorMessage = result.error.issues[0]?.message || 'Error de validación';
        setError(errorMessage);
        setLoading(false);
        return;
      }

      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, contrasena }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Error en login');
      }

      // ✅ CORREGIDO: Redirigir según rol a rutas reales
      const rol = data.user?.rol || 'cajero';
      const redirectTo = REDIRECT_POR_ROL[rol] || '/';

      console.log(`✅ Login exitoso. Rol: ${rol} → Redirigiendo a: ${redirectTo}`);

      window.location.href = redirectTo;

    } catch (err) {
      const message = err instanceof Error ? err.message : 'Error desconocido';
      setError(message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 px-4">
      <Card className="w-full max-w-md shadow-lg">
        <CardHeader className="space-y-1">
          <CardTitle className="text-2xl font-bold">Login de Acceso</CardTitle>
          <CardDescription>Ingresa tus credenciales para acceder al sistema</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="flex items-center gap-2 p-3 rounded-md bg-red-50 border border-red-200 text-red-700 text-sm">
                <AlertCircle className="h-4 w-4 flex-shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div className="space-y-2">
              <label htmlFor="email" className="block text-sm font-medium text-foreground">
                Email
              </label>
              <Input
                id="email"
                type="email"
                placeholder="tu@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={loading}
                required
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="contrasena" className="block text-sm font-medium text-foreground">
                Contraseña
              </label>
              <Input
                id="contrasena"
                type="password"
                placeholder="Ingresa tu contraseña"
                value={contrasena}
                onChange={(e) => setContrasena(e.target.value)}
                disabled={loading}
                required
              />
            </div>

            <Button 
              type="submit" 
              className="w-full bg-blue-600 hover:bg-blue-700 text-white"
              disabled={loading}
            >
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {loading ? 'Cargando...' : 'Ingresar'}
            </Button>
          </form>

          <div className="mt-4 text-center text-sm text-muted-foreground">
            <p>Cuenta de demostración disponible</p>
            <p className="text-xs mt-2">Email: <code className="bg-slate-100 px-2 py-1 rounded">admin@test.com</code></p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}