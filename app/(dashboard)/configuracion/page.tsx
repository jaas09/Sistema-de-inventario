// app/(dashboard)/configuracion/page.tsx
'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { createBrowserClient } from '@supabase/ssr';
import {
  Building2, Warehouse, Users, SettingsIcon,
  X, Plus, Loader2, AlertCircle, CheckCircle2,
  Trash2, UserX, UserCheck, RefreshCw, Database,
  MapPin, Phone, Mail, User, Shield, Clock,
  TrendingUp, Store, Package, UserPlus, Edit,
  Save, Eye, EyeOff, Search
} from 'lucide-react';

// ─── tipos ────────────────────────────────────────────────────────────────────
type Sucursal = {
  id: string; nombre: string; direccion: string; ciudad: string;
  telefono: string; email: string; activo: boolean; gerente_id: string | null;
  gerente?: { nombre: string; apellido: string };
  created_at: string;
};

type Almacen = {
  id: string; nombre: string; direccion: string; tipo: string; activo: boolean;
  responsable_id: string | null; sucursal_id: string | null;
  responsable?: { nombre: string; apellido: string };
  sucursal?: { nombre: string };
  created_at: string;
};

type Usuario = {
  id: string; nombre: string; apellido: string; email: string;
  telefono: string; rol: string; activo: boolean; tenant_id: string;
  ultimo_acceso: string | null; created_at: string;
  almacen_asignado?: { id: string; nombre: string };
  sucursal_asignada?: { id: string; nombre: string };
};

type Estadisticas = {
  totalUsuarios: number;
  usuariosActivos: number;
  usuariosConectados: number;
  totalSucursales: number;
  sucursalesActivas: number;
  totalAlmacenes: number;
  almacenesCentrales: number;
  almacenesSucursal: number;
  bodeguerosSinAlmacen: number;
  gerentesSinSucursal: number;
};

const SELECT_CLASS = "w-full border border-input rounded-md px-3 py-2 text-sm bg-background focus:outline-none focus:ring-2 focus:ring-ring";

// ─── componentes pequeños ─────────────────────────────────────────────────────
function Modal({ title, onClose, children, maxWidth = "max-w-lg" }: { title: string; onClose: () => void; children: React.ReactNode; maxWidth?: string }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
      <div className={`bg-white rounded-2xl shadow-2xl w-full ${maxWidth} mx-4 p-6 relative max-h-[90vh] overflow-y-auto`}>
        <button onClick={onClose} className="absolute top-4 right-4 text-gray-400 hover:text-gray-700"><X className="w-5 h-5" /></button>
        <h2 className="text-lg font-semibold mb-5">{title}</h2>
        {children}
      </div>
    </div>
  );
}

function ConfirmModal({ title, message, onConfirm, onClose, loading = false }: { title: string; message: string; onConfirm: () => void; onClose: () => void; loading?: boolean }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md mx-4 p-6">
        <h2 className="text-lg font-semibold mb-2">{title}</h2>
        <p className="text-muted-foreground mb-6">{message}</p>
        <div className="flex gap-3">
          <Button variant="outline" onClick={onClose} className="flex-1" disabled={loading}>Cancelar</Button>
          <Button onClick={onConfirm} className="flex-1 bg-red-600 hover:bg-red-700" disabled={loading}>
            {loading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
            Confirmar
          </Button>
        </div>
      </div>
    </div>
  );
}

function Field({ label, required, children, error }: { label: string; required?: boolean; children: React.ReactNode; error?: string }) {
  return (
    <div className="space-y-1">
      <label className="text-sm font-medium text-gray-700">
        {label}{required && <span className="text-red-500 ml-1">*</span>}
      </label>
      {children}
      {error && <p className="text-xs text-red-500">{error}</p>}
    </div>
  );
}

function Alerta({ type, msg, onClose }: { type: 'error' | 'success' | 'info'; msg: string; onClose?: () => void }) {
  const colors = {
    error: 'bg-red-50 border-red-200 text-red-700',
    success: 'bg-green-50 border-green-200 text-green-700',
    info: 'bg-blue-50 border-blue-200 text-blue-700'
  };
  const icons = {
    error: <AlertCircle className="w-4 h-4 flex-shrink-0" />,
    success: <CheckCircle2 className="w-4 h-4 flex-shrink-0" />,
    info: <Info className="w-4 h-4 flex-shrink-0" />
  };
  return (
    <div className={`flex items-center justify-between gap-2 p-3 rounded-lg text-sm ${colors[type]}`}>
      <div className="flex items-center gap-2">
        {icons[type]}
        {msg}
      </div>
      {onClose && (
        <button onClick={onClose} className="opacity-70 hover:opacity-100">
          <X className="w-3 h-3" />
        </button>
      )}
    </div>
  );
}

function Badge({ ok, label }: { ok: boolean; label?: string }) {
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${ok ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
      {label ?? (ok ? 'Activo' : 'Inactivo')}
    </span>
  );
}

function RolBadge({ rol }: { rol: string }) {
  const colors: Record<string, string> = {
    super_admin: 'bg-purple-100 text-purple-800',
    gerente_general: 'bg-blue-100 text-blue-800',
    gerente_sucursal: 'bg-indigo-100 text-indigo-800',
    cajero: 'bg-green-100 text-green-800',
    bodeguero: 'bg-orange-100 text-orange-800',
    contador: 'bg-yellow-100 text-yellow-800',
  };
  const labels: Record<string, string> = {
    super_admin: 'Super Admin', gerente_general: 'Gerente General',
    gerente_sucursal: 'Gerente Sucursal', cajero: 'Cajero',
    bodeguero: 'Bodeguero', contador: 'Contador',
  };
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${colors[rol] ?? 'bg-gray-100 text-gray-800'}`}>
      {labels[rol] ?? rol}
    </span>
  );
}

function Spinner() {
  return <div className="flex justify-center py-8"><Loader2 className="w-6 h-6 animate-spin text-blue-600" /></div>;
}

// ─── página principal ─────────────────────────────────────────────────────────
export default function ConfiguracionPage() {
  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );

  // ── estado general
  const [userActual, setUserActual] = useState<any>(null);
  const [estadisticas, setEstadisticas] = useState<Estadisticas | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  // ── sucursales
  const [sucursales, setSucursales] = useState<Sucursal[]>([]);
  const [loadingSuc, setLoadingSuc] = useState(true);
  const [modalSuc, setModalSuc] = useState(false);
  const [savingSuc, setSavingSuc] = useState(false);
  const [alertSuc, setAlertSuc] = useState<{ type: 'error' | 'success'; msg: string } | null>(null);
  const [formSuc, setFormSuc] = useState({ nombre: '', direccion: '', ciudad: '', telefono: '', email: '', gerente_id: '' });

  // ── almacenes
  const [almacenes, setAlmacenes] = useState<Almacen[]>([]);
  const [loadingAlm, setLoadingAlm] = useState(true);
  const [modalAlm, setModalAlm] = useState(false);
  const [savingAlm, setSavingAlm] = useState(false);
  const [alertAlm, setAlertAlm] = useState<{ type: 'error' | 'success'; msg: string } | null>(null);
  const [formAlm, setFormAlm] = useState({ nombre: '', direccion: '', tipo: 'sucursal', responsable_id: '', sucursal_id: '' });
  const [editandoAlmacen, setEditandoAlmacen] = useState<Almacen | null>(null);

  // ── usuarios
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [loadingUsr, setLoadingUsr] = useState(true);
  const [modalUsr, setModalUsr] = useState(false);
  const [savingUsr, setSavingUsr] = useState(false);
  const [alertUsr, setAlertUsr] = useState<{ type: 'error' | 'success'; msg: string } | null>(null);
  const [formUsr, setFormUsr] = useState({ 
    nombre: '', apellido: '', email: '', telefono: '', rol: 'cajero', 
    contrasena: '', almacen_id: '', sucursal_id: '' 
  });
  const [editandoUsuario, setEditandoUsuario] = useState<Usuario | null>(null);
  const [tabRol, setTabRol] = useState('todos');
  const [confirmModal, setConfirmModal] = useState<{ show: boolean; userId: string; action: 'disable' | 'delete' | 'toggle' } | null>(null);
  const [busquedaUsuario, setBusquedaUsuario] = useState('');

  useEffect(() => { 
    cargarDatosIniciales(); 
  }, []);

  async function cargarDatosIniciales() {
    setRefreshing(true);
    await Promise.all([
      fetchUsuarioActual(),
      fetchEstadisticas(),
      fetchSucursales(),
      fetchAlmacenes(),
      fetchUsuarios()
    ]);
    setRefreshing(false);
  }

  async function fetchUsuarioActual() {
    const res = await fetch('/api/auth/me', { credentials: 'include' });
    if (res.ok) {
      const data = await res.json();
      setUserActual(data.user);
    }
  }

  async function fetchEstadisticas() {
    // Contar usuarios
    const { data: usuariosData } = await supabase.from('usuarios').select('id, rol, activo, ultimo_acceso');
    const ahora = new Date();
    const hace5Min = new Date(ahora.getTime() - 5 * 60 * 1000).toISOString();
    
    const usuariosActivos = usuariosData?.filter(u => u.activo) || [];
    const usuariosConectados = usuariosData?.filter(u => u.ultimo_acceso && u.ultimo_acceso > hace5Min) || [];
    
    // Contar sucursales
    const { data: sucursalesData } = await supabase.from('sucursales').select('id, activo');
    
    // Contar almacenes
    const { data: almacenesData } = await supabase.from('almacenes').select('id, tipo, responsable_id');
    
    // Bodegueros sin almacén
    const bodegueros = usuariosData?.filter(u => u.rol === 'bodeguero' && u.activo) || [];
    const bodeguerosConAlmacen = almacenesData?.filter(a => a.responsable_id).map(a => a.responsable_id) || [];
    const bodeguerosSinAlmacen = bodegueros.filter(b => !bodeguerosConAlmacen.includes(b.id)).length;
    
    // Gerentes sin sucursal
    const gerentes = usuariosData?.filter(u => u.rol === 'gerente_sucursal' && u.activo) || [];
    const gerentesConSucursal = sucursalesData?.filter(s => s.gerente_id).map(s => s.gerente_id) || [];
    const gerentesSinSucursal = gerentes.filter(g => !gerentesConSucursal.includes(g.id)).length;

    setEstadisticas({
      totalUsuarios: usuariosData?.length || 0,
      usuariosActivos: usuariosActivos.length,
      usuariosConectados: usuariosConectados.length,
      totalSucursales: sucursalesData?.length || 0,
      sucursalesActivas: sucursalesData?.filter(s => s.activo).length || 0,
      totalAlmacenes: almacenesData?.length || 0,
      almacenesCentrales: almacenesData?.filter(a => a.tipo === 'central').length || 0,
      almacenesSucursal: almacenesData?.filter(a => a.tipo === 'sucursal').length || 0,
      bodeguerosSinAlmacen,
      gerentesSinSucursal,
    });
  }

  async function fetchSucursales() {
    setLoadingSuc(true);
    const { data, error } = await supabase
      .from('sucursales')
      .select(`
        *,
        gerente:usuarios!gerente_id(id, nombre, apellido, email)
      `)
      .order('nombre');
    
    if (error) {
      console.error('Error fetching sucursales:', error);
    } else {
      setSucursales(data || []);
    }
    setLoadingSuc(false);
  }

  async function fetchAlmacenes() {
    setLoadingAlm(true);
    const { data, error } = await supabase
      .from('almacenes')
      .select(`
        *,
        responsable:usuarios!responsable_id(id, nombre, apellido, email),
        sucursal:sucursales!sucursal_id(id, nombre)
      `)
      .order('nombre');
    
    if (error) {
      console.error('Error fetching almacenes:', error);
    } else {
      setAlmacenes(data || []);
    }
    setLoadingAlm(false);
  }

  async function fetchUsuarios() {
    setLoadingUsr(true);
    const { data, error } = await supabase
      .from('usuarios')
      .select('*')
      .order('created_at', { ascending: false });
    
    if (error) {
      console.error('Error fetching usuarios:', error);
    } else {
      // Obtener asignaciones
      const usuariosConAsignaciones = await Promise.all((data || []).map(async (u) => {
        let almacenAsignado = null;
        let sucursalAsignada = null;
        
        if (u.rol === 'bodeguero') {
          const { data: almacen } = await supabase
            .from('almacenes')
            .select('id, nombre')
            .eq('responsable_id', u.id)
            .maybeSingle();
          almacenAsignado = almacen;
        }
        
        if (u.rol === 'gerente_sucursal') {
          const { data: sucursal } = await supabase
            .from('sucursales')
            .select('id, nombre')
            .eq('gerente_id', u.id)
            .maybeSingle();
          sucursalAsignada = sucursal;
        }
        
        return { ...u, almacen_asignado: almacenAsignado, sucursal_asignada: sucursalAsignada };
      }));
      
      setUsuarios(usuariosConAsignaciones);
    }
    setLoadingUsr(false);
  }

  // ── acciones de usuarios
  async function toggleUsuarioActivo(id: string, activo: boolean) {
    const { error } = await supabase
      .from('usuarios')
      .update({ activo: !activo })
      .eq('id', id);
    
    if (!error) {
      await fetchUsuarios();
      await fetchEstadisticas();
      setAlertUsr({ type: 'success', msg: `Usuario ${!activo ? 'activado' : 'desactivado'} correctamente` });
      setTimeout(() => setAlertUsr(null), 3000);
    } else {
      setAlertUsr({ type: 'error', msg: 'Error al cambiar estado' });
    }
  }

  async function eliminarUsuario(id: string) {
    if (userActual?.id === id) {
      setAlertUsr({ type: 'error', msg: 'No puedes eliminar tu propio usuario' });
      setConfirmModal(null);
      return;
    }
    
    const { error } = await supabase.from('usuarios').delete().eq('id', id);
    
    if (!error) {
      await fetchUsuarios();
      await fetchEstadisticas();
      setAlertUsr({ type: 'success', msg: 'Usuario eliminado correctamente' });
      setTimeout(() => setAlertUsr(null), 3000);
    } else {
      setAlertUsr({ type: 'error', msg: 'Error al eliminar usuario' });
    }
    setConfirmModal(null);
  }

  async function editarUsuario(usuario: Usuario) {
    setEditandoUsuario(usuario);
    setFormUsr({
      nombre: usuario.nombre,
      apellido: usuario.apellido,
      email: usuario.email,
      telefono: usuario.telefono || '',
      rol: usuario.rol,
      contrasena: '', // No mostrar contraseña existente
      almacen_id: usuario.almacen_asignado?.id || '',
      sucursal_id: usuario.sucursal_asignada?.id || ''
    });
    setModalUsr(true);
  }

  async function actualizarUsuario() {
    if (!editandoUsuario) return;
    
    setSavingUsr(true);
    
    // Actualizar datos básicos
    const updateData: any = {
      nombre: formUsr.nombre,
      apellido: formUsr.apellido,
      telefono: formUsr.telefono,
      rol: formUsr.rol
    };
    
    // Si se proporcionó nueva contraseña, actualizarla en auth
    if (formUsr.contrasena) {
      const { error: authError } = await supabase.auth.updateUser({
        password: formUsr.contrasena
      });
      if (authError) {
        setAlertUsr({ type: 'error', msg: authError.message });
        setSavingUsr(false);
        return;
      }
    }
    
    const { error } = await supabase
      .from('usuarios')
      .update(updateData)
      .eq('id', editandoUsuario.id);
    
    if (!error) {
      // Actualizar asignación de almacén si es bodeguero
      if (formUsr.rol === 'bodeguero') {
        // Remover asignación anterior
        await supabase
          .from('almacenes')
          .update({ responsable_id: null })
          .eq('responsable_id', editandoUsuario.id);
        
        // Asignar nuevo almacén
        if (formUsr.almacen_id) {
          await supabase
            .from('almacenes')
            .update({ responsable_id: editandoUsuario.id })
            .eq('id', formUsr.almacen_id);
        }
      }
      
      // Actualizar asignación de sucursal si es gerente
      if (formUsr.rol === 'gerente_sucursal') {
        // Remover asignación anterior
        await supabase
          .from('sucursales')
          .update({ gerente_id: null })
          .eq('gerente_id', editandoUsuario.id);
        
        // Asignar nueva sucursal
        if (formUsr.sucursal_id) {
          await supabase
            .from('sucursales')
            .update({ gerente_id: editandoUsuario.id })
            .eq('id', formUsr.sucursal_id);
        }
      }
      
      setAlertUsr({ type: 'success', msg: 'Usuario actualizado correctamente' });
      await fetchUsuarios();
      await fetchEstadisticas();
      setTimeout(() => {
        setModalUsr(false);
        setEditandoUsuario(null);
        setAlertUsr(null);
      }, 1500);
    } else {
      setAlertUsr({ type: 'error', msg: error.message });
    }
    setSavingUsr(false);
  }

  // ── acciones de almacenes
  async function editarAlmacen(almacen: Almacen) {
    setEditandoAlmacen(almacen);
    setFormAlm({
      nombre: almacen.nombre,
      direccion: almacen.direccion || '',
      tipo: almacen.tipo,
      responsable_id: almacen.responsable_id || '',
      sucursal_id: almacen.sucursal_id || ''
    });
    setModalAlm(true);
  }

  async function actualizarAlmacen() {
    if (!editandoAlmacen) return;
    
    setSavingAlm(true);
    
    const updateData: any = {
      nombre: formAlm.nombre,
      direccion: formAlm.direccion,
      tipo: formAlm.tipo
    };
    
    if (formAlm.tipo === 'sucursal') {
      updateData.sucursal_id = formAlm.sucursal_id || null;
    }
    
    const { error } = await supabase
      .from('almacenes')
      .update(updateData)
      .eq('id', editandoAlmacen.id);
    
    if (!error) {
      setAlertAlm({ type: 'success', msg: 'Almacén actualizado correctamente' });
      await fetchAlmacenes();
      await fetchEstadisticas();
      setTimeout(() => {
        setModalAlm(false);
        setEditandoAlmacen(null);
        setAlertAlm(null);
      }, 1500);
    } else {
      setAlertAlm({ type: 'error', msg: error.message });
    }
    setSavingAlm(false);
  }

  // ── guardar nuevo
  async function guardarSucursal() {
    if (!formSuc.nombre || !formSuc.direccion) { 
      setAlertSuc({ type: 'error', msg: 'Nombre y dirección son obligatorios.' }); 
      return; 
    }
    
    setSavingSuc(true);
    const { error } = await supabase
      .from('sucursales')
      .insert({
        tenant_id: userActual?.tenant_id,
        nombre: formSuc.nombre,
        direccion: formSuc.direccion,
        ciudad: formSuc.ciudad,
        telefono: formSuc.telefono,
        email: formSuc.email,
        gerente_id: formSuc.gerente_id || null,
        activo: true
      });
    
    if (!error) {
      setAlertSuc({ type: 'success', msg: 'Sucursal creada correctamente' });
      setFormSuc({ nombre: '', direccion: '', ciudad: '', telefono: '', email: '', gerente_id: '' });
      await fetchSucursales();
      await fetchEstadisticas();
      setTimeout(() => { setModalSuc(false); setAlertSuc(null); }, 1500);
    } else {
      setAlertSuc({ type: 'error', msg: error.message });
    }
    setSavingSuc(false);
  }

  async function guardarAlmacen() {
    if (!formAlm.nombre) { 
      setAlertAlm({ type: 'error', msg: 'El nombre es obligatorio.' }); 
      return; 
    }
    
    setSavingAlm(true);
    const dataToInsert: any = {
      tenant_id: userActual?.tenant_id,
      nombre: formAlm.nombre,
      direccion: formAlm.direccion,
      tipo: formAlm.tipo,
      responsable_id: formAlm.responsable_id || null,
      activo: true
    };
    
    if (formAlm.tipo === 'sucursal' && formAlm.sucursal_id) {
      dataToInsert.sucursal_id = formAlm.sucursal_id;
    }
    
    const { error } = await supabase.from('almacenes').insert(dataToInsert);
    
    if (!error) {
      setAlertAlm({ type: 'success', msg: 'Almacén creado correctamente' });
      setFormAlm({ nombre: '', direccion: '', tipo: 'sucursal', responsable_id: '', sucursal_id: '' });
      await fetchAlmacenes();
      await fetchEstadisticas();
      setTimeout(() => { setModalAlm(false); setAlertAlm(null); }, 1500);
    } else {
      setAlertAlm({ type: 'error', msg: error.message });
    }
    setSavingAlm(false);
  }

  async function guardarUsuario() {
    if (!formUsr.nombre || !formUsr.apellido || !formUsr.email) {
      setAlertUsr({ type: 'error', msg: 'Nombre, apellido y email son obligatorios.' });
      return;
    }
    
    if (!editandoUsuario && !formUsr.contrasena) {
      setAlertUsr({ type: 'error', msg: 'La contraseña es obligatoria para nuevos usuarios.' });
      return;
    }
    
    setSavingUsr(true);
    
    if (editandoUsuario) {
      await actualizarUsuario();
    } else {
      // Crear nuevo usuario
      const { data: { user: authUser }, error: authError } = await supabase.auth.signUp({
        email: formUsr.email,
        password: formUsr.contrasena,
        options: {
          data: {
            nombre: formUsr.nombre,
            apellido: formUsr.apellido,
            rol: formUsr.rol
          }
        }
      });
      
      if (authError) {
        setAlertUsr({ type: 'error', msg: authError.message });
        setSavingUsr(false);
        return;
      }
      
      // Insertar en tabla usuarios
      const { error: dbError } = await supabase
        .from('usuarios')
        .insert({
          id: authUser?.id,
          tenant_id: userActual?.tenant_id,
          email: formUsr.email,
          nombre: formUsr.nombre,
          apellido: formUsr.apellido,
          telefono: formUsr.telefono,
          rol: formUsr.rol,
          contrasena_hash: 'auth_managed',
          activo: true
        });
      
      if (!dbError) {
        // Si es bodeguero, asignar almacén
        if (formUsr.rol === 'bodeguero' && formUsr.almacen_id) {
          await supabase
            .from('almacenes')
            .update({ responsable_id: authUser?.id })
            .eq('id', formUsr.almacen_id);
        }
        
        // Si es gerente sucursal, asignar sucursal
        if (formUsr.rol === 'gerente_sucursal' && formUsr.sucursal_id) {
          await supabase
            .from('sucursales')
            .update({ gerente_id: authUser?.id })
            .eq('id', formUsr.sucursal_id);
        }
        
        setAlertUsr({ type: 'success', msg: 'Usuario creado correctamente' });
        setFormUsr({ nombre: '', apellido: '', email: '', telefono: '', rol: 'cajero', contrasena: '', almacen_id: '', sucursal_id: '' });
        await fetchUsuarios();
        await fetchEstadisticas();
        setTimeout(() => { setModalUsr(false); setAlertUsr(null); }, 1500);
      } else {
        setAlertUsr({ type: 'error', msg: dbError.message });
      }
    }
    setSavingUsr(false);
  }

  // ── listas filtradas
  const bodegueros = usuarios.filter(u => u.rol === 'bodeguero' && u.activo);
  const gerentes = usuarios.filter(u => u.rol === 'gerente_sucursal' && u.activo);
  const almacenesDisponibles = almacenes.filter(a => !a.responsable_id);
  const sucursalesDisponibles = sucursales.filter(s => !s.gerente_id);

  const ROLES_TABS = [
    { key: 'todos', label: 'Todos' },
    { key: 'cajero', label: 'Cajeros' },
    { key: 'bodeguero', label: 'Bodegueros' },
    { key: 'gerente_sucursal', label: 'Gerentes Sucursal' },
    { key: 'gerente_general', label: 'Gerentes Generales' },
    { key: 'contador', label: 'Contadores' },
    { key: 'super_admin', label: 'Admins' },
  ];
  
  const usuariosFiltrados = usuarios.filter(u => {
    if (tabRol !== 'todos' && u.rol !== tabRol) return false;
    if (busquedaUsuario) {
      const searchLower = busquedaUsuario.toLowerCase();
      return u.nombre.toLowerCase().includes(searchLower) ||
             u.apellido.toLowerCase().includes(searchLower) ||
             u.email.toLowerCase().includes(searchLower);
    }
    return true;
  });

  // ─────────────────────────────────────────────────────────────────────────────
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Configuración</h1>
          <p className="text-muted-foreground mt-2">Gestiona sucursales, almacenes y usuarios del sistema</p>
        </div>
        <Button variant="outline" onClick={cargarDatosIniciales} disabled={refreshing}>
          <RefreshCw className={`w-4 h-4 mr-2 ${refreshing ? 'animate-spin' : ''}`} />
          Refrescar
        </Button>
      </div>

      {/* Dashboard de estadísticas */}
      {estadisticas && (
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
          <Card>
            <CardContent className="pt-4">
              <div className="flex items-center gap-2 text-muted-foreground mb-1">
                <Users className="w-4 h-4" />
                <span className="text-xs">Usuarios</span>
              </div>
              <p className="text-2xl font-bold">{estadisticas.totalUsuarios}</p>
              <p className="text-xs text-green-600">{estadisticas.usuariosActivos} activos</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-4">
              <div className="flex items-center gap-2 text-muted-foreground mb-1">
                <Clock className="w-4 h-4" />
                <span className="text-xs">Conectados</span>
              </div>
              <p className="text-2xl font-bold">{estadisticas.usuariosConectados}</p>
              <p className="text-xs text-muted-foreground">últimos 5 min</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-4">
              <div className="flex items-center gap-2 text-muted-foreground mb-1">
                <Store className="w-4 h-4" />
                <span className="text-xs">Sucursales</span>
              </div>
              <p className="text-2xl font-bold">{estadisticas.totalSucursales}</p>
              <p className="text-xs text-green-600">{estadisticas.sucursalesActivas} activas</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-4">
              <div className="flex items-center gap-2 text-muted-foreground mb-1">
                <Package className="w-4 h-4" />
                <span className="text-xs">Almacenes</span>
              </div>
              <p className="text-2xl font-bold">{estadisticas.totalAlmacenes}</p>
              <p className="text-xs text-muted-foreground">{estadisticas.almacenesCentrales} central / {estadisticas.almacenesSucursal} sucursal</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-4">
              <div className="flex items-center gap-2 text-orange-500 mb-1">
                <AlertCircle className="w-4 h-4" />
                <span className="text-xs">Bodegueros sin almacén</span>
              </div>
              <p className="text-2xl font-bold text-orange-600">{estadisticas.bodeguerosSinAlmacen}</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-4">
              <div className="flex items-center gap-2 text-orange-500 mb-1">
                <AlertCircle className="w-4 h-4" />
                <span className="text-xs">Gerentes sin sucursal</span>
              </div>
              <p className="text-2xl font-bold text-orange-600">{estadisticas.gerentesSinSucursal}</p>
            </CardContent>
          </Card>
        </div>
      )}

      <Tabs defaultValue="almacenes" className="space-y-4">
        <TabsList className="flex flex-wrap gap-2">
          <TabsTrigger value="sucursales" className="gap-2"><Building2 className="w-4 h-4" />Sucursales</TabsTrigger>
          <TabsTrigger value="almacenes" className="gap-2"><Warehouse className="w-4 h-4" />Almacenes</TabsTrigger>
          <TabsTrigger value="usuarios" className="gap-2"><Users className="w-4 h-4" />Usuarios</TabsTrigger>
          <TabsTrigger value="general" className="gap-2"><SettingsIcon className="w-4 h-4" />General</TabsTrigger>
        </TabsList>

        {/* ── SUCURSALES ── */}
        <TabsContent value="sucursales" className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-semibold">Mis Sucursales</h2>
            <Button onClick={() => setModalSuc(true)} className="gap-2 bg-blue-600 hover:bg-blue-700">
              <Plus className="w-4 h-4" />Nueva Sucursal
            </Button>
          </div>
          <Card>
            <CardHeader><CardTitle className="text-base">Sucursales Registradas ({sucursales.length})</CardTitle></CardHeader>
            <CardContent>
              {loadingSuc ? <Spinner /> : sucursales.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <Building2 className="w-8 h-8 mx-auto mb-2 opacity-50" />
                  <p>No hay sucursales registradas</p>
                  <Button variant="outline" size="sm" onClick={() => setModalSuc(true)} className="mt-2">
                    <Plus className="w-4 h-4 mr-1" />Crear primera sucursal
                  </Button>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead><tr className="border-b">
                      <th className="text-left py-3 px-4">Nombre</th>
                      <th className="text-left py-3 px-4">Dirección</th>
                      <th className="text-left py-3 px-4">Ciudad</th>
                      <th className="text-left py-3 px-4">Gerente</th>
                      <th className="text-left py-3 px-4">Estado</th>
                    </tr></thead>
                    <tbody>
                      {sucursales.map(s => (
                        <tr key={s.id} className="border-b hover:bg-gray-50">
                          <td className="py-3 px-4 font-medium">{s.nombre}</td>
                          <td className="py-3 px-4">{s.direccion}</td>
                          <td className="py-3 px-4">{s.ciudad || '-'}</td>
                          <td className="py-3 px-4">
                            {s.gerente ? `${s.gerente.nombre} ${s.gerente.apellido}` : <span className="text-gray-400 text-xs">Sin asignar</span>}
                          </td>
                          <td className="py-3 px-4"><Badge ok={s.activo} /></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* ── ALMACENES ── */}
        <TabsContent value="almacenes" className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-semibold">Mis Almacenes</h2>
            <Button onClick={() => { setEditandoAlmacen(null); setModalAlm(true); }} className="gap-2 bg-blue-600 hover:bg-blue-700">
              <Plus className="w-4 h-4" />Nuevo Almacén
            </Button>
          </div>
          <Card>
            <CardHeader><CardTitle className="text-base">Almacenes Registrados ({almacenes.length})</CardTitle></CardHeader>
            <CardContent>
              {loadingAlm ? <Spinner /> : almacenes.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <Warehouse className="w-8 h-8 mx-auto mb-2 opacity-50" />
                  <p>No hay almacenes registrados</p>
                  <Button variant="outline" size="sm" onClick={() => { setEditandoAlmacen(null); setModalAlm(true); }} className="mt-2">
                    <Plus className="w-4 h-4 mr-1" />Crear primer almacén
                  </Button>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead><tr className="border-b">
                      <th className="text-left py-3 px-4">Nombre</th>
                      <th className="text-left py-3 px-4">Dirección</th>
                      <th className="text-left py-3 px-4">Tipo</th>
                      <th className="text-left py-3 px-4">Sucursal</th>
                      <th className="text-left py-3 px-4">Responsable</th>
                      <th className="text-left py-3 px-4">Estado</th>
                      <th className="text-center py-3 px-4">Acciones</th>
                    </tr></thead>
                    <tbody>
                      {almacenes.map(a => (
                        <tr key={a.id} className="border-b hover:bg-gray-50">
                          <td className="py-3 px-4 font-medium">{a.nombre}</td>
                          <td className="py-3 px-4">{a.direccion || '-'}</td>
                          <td className="py-3 px-4">
                            <span className={`px-2 py-0.5 rounded-full text-xs ${a.tipo === 'central' ? 'bg-purple-100 text-purple-800' : 'bg-blue-100 text-blue-800'}`}>
                              {a.tipo === 'central' ? '🏭 Central' : '🏪 Sucursal'}
                            </span>
                          </td>
                          <td className="py-3 px-4">{a.sucursal?.nombre || '-'}</td>
                          <td className="py-3 px-4">
                            {a.responsable ? `${a.responsable.nombre} ${a.responsable.apellido}` : <span className="text-gray-400 text-xs">Sin asignar</span>}
                          </td>
                          <td className="py-3 px-4"><Badge ok={a.activo} /></td>
                          <td className="py-3 px-4 text-center">
                            <button
                              onClick={() => editarAlmacen(a)}
                              className="p-1 hover:bg-gray-100 rounded text-blue-600"
                              title="Editar"
                            >
                              <Edit className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* ── USUARIOS ── */}
        <TabsContent value="usuarios" className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-semibold">Usuarios del Sistema</h2>
            <Button onClick={() => { setEditandoUsuario(null); setModalUsr(true); }} className="gap-2 bg-blue-600 hover:bg-blue-700">
              <UserPlus className="w-4 h-4" />Nuevo Usuario
            </Button>
          </div>
          
          {alertUsr && <Alerta type={alertUsr.type} msg={alertUsr.msg} onClose={() => setAlertUsr(null)} />}
          
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Listado de Usuarios</CardTitle>
            </CardHeader>
            <CardContent>
              {loadingUsr ? <Spinner /> : (
                <>
                  <div className="flex flex-wrap gap-2 mb-4">
                    {ROLES_TABS.map(t => {
                      const count = t.key === 'todos' ? usuarios.length : usuarios.filter(u => u.rol === t.key).length;
                      return (
                        <button
                          key={t.key}
                          onClick={() => setTabRol(t.key)}
                          className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${tabRol === t.key ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
                        >
                          {t.label} <span className={`ml-1 ${tabRol === t.key ? 'opacity-80' : 'opacity-60'}`}>({count})</span>
                        </button>
                      );
                    })}
                  </div>
                  
                  <div className="relative mb-4">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                      placeholder="Buscar por nombre, apellido o email..."
                      value={busquedaUsuario}
                      onChange={(e) => setBusquedaUsuario(e.target.value)}
                      className="pl-10"
                    />
                  </div>

                  {usuariosFiltrados.length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground">
                      <Users className="w-8 h-8 mx-auto mb-2 opacity-50" />
                      <p>No hay usuarios con este rol</p>
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead><tr className="border-b">
                          <th className="text-left py-3 px-4">Usuario</th>
                          <th className="text-left py-3 px-4">Email</th>
                          <th className="text-left py-3 px-4">Rol</th>
                          <th className="text-left py-3 px-4">Asignación</th>
                          <th className="text-left py-3 px-4">Estado</th>
                          <th className="text-left py-3 px-4">Último acceso</th>
                          <th className="text-center py-3 px-4">Acciones</th>
                        </tr></thead>
                        <tbody>
                          {usuariosFiltrados.map(u => {
                            const estaConectado = u.ultimo_acceso && new Date(u.ultimo_acceso) > new Date(Date.now() - 5 * 60 * 1000);
                            return (
                              <tr key={u.id} className="border-b hover:bg-gray-50">
                                <td className="py-3 px-4 font-medium">
                                  {u.nombre} {u.apellido}
                                  {estaConectado && <span className="ml-2 inline-block w-2 h-2 rounded-full bg-green-500" title="Conectado" />}
                                 </td>
                                <td className="py-3 px-4">{u.email}</td>
                                <td className="py-3 px-4"><RolBadge rol={u.rol} /></td>
                                <td className="py-3 px-4 text-xs">
                                  {u.rol === 'bodeguero' && u.almacen_asignado && (
                                    <span className="text-green-600">🏪 {u.almacen_asignado.nombre}</span>
                                  )}
                                  {u.rol === 'bodeguero' && !u.almacen_asignado && (
                                    <span className="text-orange-500">⚠️ Sin almacén</span>
                                  )}
                                  {u.rol === 'gerente_sucursal' && u.sucursal_asignada && (
                                    <span className="text-green-600">🏢 {u.sucursal_asignada.nombre}</span>
                                  )}
                                  {u.rol === 'gerente_sucursal' && !u.sucursal_asignada && (
                                    <span className="text-orange-500">⚠️ Sin sucursal</span>
                                  )}
                                  {(u.rol !== 'bodeguero' && u.rol !== 'gerente_sucursal') && (
                                    <span className="text-gray-400">—</span>
                                  )}
                                 </td>
                                <td className="py-3 px-4"><Badge ok={u.activo} /></td>
                                <td className="py-3 px-4 text-xs">
                                  {u.ultimo_acceso ? new Date(u.ultimo_acceso).toLocaleString() : 'Nunca'}
                                 </td>
                                <td className="py-3 px-4 text-center">
                                  <div className="flex gap-1 justify-center">
                                    <button
                                      onClick={() => editarUsuario(u)}
                                      className="p-1 hover:bg-gray-100 rounded text-blue-600"
                                      title="Editar"
                                    >
                                      <Edit className="w-4 h-4" />
                                    </button>
                                    <button
                                      onClick={() => toggleUsuarioActivo(u.id, u.activo)}
                                      className="p-1 hover:bg-gray-100 rounded"
                                      title={u.activo ? 'Deshabilitar' : 'Habilitar'}
                                    >
                                      {u.activo ? <UserX className="w-4 h-4 text-orange-500" /> : <UserCheck className="w-4 h-4 text-green-500" />}
                                    </button>
                                    {userActual?.id !== u.id && (
                                      <button
                                        onClick={() => setConfirmModal({ show: true, userId: u.id, action: 'delete' })}
                                        className="p-1 hover:bg-gray-100 rounded"
                                        title="Eliminar"
                                      >
                                        <Trash2 className="w-4 h-4 text-red-500" />
                                      </button>
                                    )}
                                  </div>
                                 </td>
                               </tr>
                            );
                          })}
                        </tbody>
                       </table>
                    </div>
                  )}
                </>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* ── GENERAL ── */}
        <TabsContent value="general">
          <Card>
            <CardHeader><CardTitle>Información General</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <p className="text-sm text-blue-900 font-medium mb-2">📊 Resumen del sistema:</p>
                <ul className="text-sm text-blue-800 space-y-1">
                  <li>• {estadisticas?.totalUsuarios} usuarios registrados</li>
                  <li>• {estadisticas?.usuariosConectados} usuarios conectados ahora</li>
                  <li>• {estadisticas?.totalSucursales} sucursales</li>
                  <li>• {estadisticas?.totalAlmacenes} almacenes</li>
                </ul>
              </div>
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                <p className="text-sm text-yellow-800 font-medium mb-2">⚠️ Pendientes de asignación:</p>
                <ul className="text-sm text-yellow-700 space-y-1">
                  <li>• {estadisticas?.bodeguerosSinAlmacen} bodegueros sin almacén asignado</li>
                  <li>• {estadisticas?.gerentesSinSucursal} gerentes sin sucursal asignada</li>
                </ul>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* MODAL SUCURSAL */}
      {modalSuc && (
        <Modal title="Nueva Sucursal" onClose={() => { setModalSuc(false); setAlertSuc(null); }}>
          <div className="space-y-3">
            {alertSuc && <Alerta type={alertSuc.type} msg={alertSuc.msg} onClose={() => setAlertSuc(null)} />}
            <Field label="Nombre" required><Input placeholder="Ej: Sucursal Centro" value={formSuc.nombre} onChange={e => setFormSuc(p => ({ ...p, nombre: e.target.value }))} /></Field>
            <Field label="Dirección" required><Input placeholder="Ej: Av. Principal 123" value={formSuc.direccion} onChange={e => setFormSuc(p => ({ ...p, direccion: e.target.value }))} /></Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Ciudad"><Input placeholder="Cochabamba" value={formSuc.ciudad} onChange={e => setFormSuc(p => ({ ...p, ciudad: e.target.value }))} /></Field>
              <Field label="Teléfono"><Input placeholder="77712345" value={formSuc.telefono} onChange={e => setFormSuc(p => ({ ...p, telefono: e.target.value }))} /></Field>
            </div>
            <Field label="Email"><Input type="email" placeholder="sucursal@empresa.com" value={formSuc.email} onChange={e => setFormSuc(p => ({ ...p, email: e.target.value }))} /></Field>
            <Field label="Gerente de Sucursal">
              <select value={formSuc.gerente_id} onChange={e => setFormSuc(p => ({ ...p, gerente_id: e.target.value }))} className={SELECT_CLASS}>
                <option value="">— Seleccionar gerente —</option>
                {gerentes.map(g => (<option key={g.id} value={g.id}>{g.nombre} {g.apellido} ({g.email})</option>))}
              </select>
            </Field>
            <div className="flex gap-2 pt-2">
              <Button onClick={guardarSucursal} disabled={savingSuc} className="flex-1 bg-blue-600 hover:bg-blue-700">
                {savingSuc && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {savingSuc ? 'Guardando...' : 'Guardar'}
              </Button>
              <Button variant="outline" onClick={() => { setModalSuc(false); setAlertSuc(null); }} className="flex-1">Cancelar</Button>
            </div>
          </div>
        </Modal>
      )}

      {/* MODAL ALMACÉN (CREAR/EDITAR) */}
      {modalAlm && (
        <Modal title={editandoAlmacen ? "Editar Almacén" : "Nuevo Almacén"} onClose={() => { setModalAlm(false); setAlertAlm(null); setEditandoAlmacen(null); }}>
          <div className="space-y-3">
            {alertAlm && <Alerta type={alertAlm.type} msg={alertAlm.msg} onClose={() => setAlertAlm(null)} />}
            <Field label="Nombre" required><Input placeholder="Ej: Almacén Central" value={formAlm.nombre} onChange={e => setFormAlm(p => ({ ...p, nombre: e.target.value }))} /></Field>
            <Field label="Dirección"><Input placeholder="Ej: Zona Norte" value={formAlm.direccion} onChange={e => setFormAlm(p => ({ ...p, direccion: e.target.value }))} /></Field>
            <Field label="Tipo" required>
              <select value={formAlm.tipo} onChange={e => setFormAlm(p => ({ ...p, tipo: e.target.value }))} className={SELECT_CLASS}>
                <option value="central">Central</option>
                <option value="sucursal">Sucursal</option>
              </select>
            </Field>
            {formAlm.tipo === 'sucursal' && (
              <Field label="Pertenece a Sucursal">
                <select value={formAlm.sucursal_id} onChange={e => setFormAlm(p => ({ ...p, sucursal_id: e.target.value }))} className={SELECT_CLASS}>
                  <option value="">— Seleccionar sucursal —</option>
                  {sucursales.map(s => (<option key={s.id} value={s.id}>{s.nombre}</option>))}
                </select>
              </Field>
            )}
            <Field label="Responsable (Bodeguero)">
              <select value={formAlm.responsable_id} onChange={e => setFormAlm(p => ({ ...p, responsable_id: e.target.value }))} className={SELECT_CLASS}>
                <option value="">— Seleccionar bodeguero —</option>
                {bodegueros.map(b => (<option key={b.id} value={b.id}>{b.nombre} {b.apellido} ({b.email})</option>))}
              </select>
            </Field>
            <div className="flex gap-2 pt-2">
              <Button onClick={editandoAlmacen ? actualizarAlmacen : guardarAlmacen} disabled={savingAlm} className="flex-1 bg-blue-600 hover:bg-blue-700">
                {savingAlm && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {savingAlm ? 'Guardando...' : (editandoAlmacen ? 'Actualizar' : 'Guardar')}
              </Button>
              <Button variant="outline" onClick={() => { setModalAlm(false); setAlertAlm(null); setEditandoAlmacen(null); }} className="flex-1">Cancelar</Button>
            </div>
          </div>
        </Modal>
      )}

      {/* MODAL USUARIO (CREAR/EDITAR) */}
      {modalUsr && (
        <Modal title={editandoUsuario ? "Editar Usuario" : "Nuevo Usuario"} onClose={() => { setModalUsr(false); setAlertUsr(null); setEditandoUsuario(null); }} maxWidth="max-w-2xl">
          <div className="space-y-3">
            {alertUsr && <Alerta type={alertUsr.type} msg={alertUsr.msg} onClose={() => setAlertUsr(null)} />}
            <div className="grid grid-cols-2 gap-3">
              <Field label="Nombre" required><Input placeholder="Juan" value={formUsr.nombre} onChange={e => setFormUsr(p => ({ ...p, nombre: e.target.value }))} /></Field>
              <Field label="Apellido" required><Input placeholder="Pérez" value={formUsr.apellido} onChange={e => setFormUsr(p => ({ ...p, apellido: e.target.value }))} /></Field>
            </div>
            <Field label="Email" required><Input type="email" placeholder="juan@empresa.com" value={formUsr.email} onChange={e => setFormUsr(p => ({ ...p, email: e.target.value }))} /></Field>
            <Field label="Teléfono"><Input placeholder="77712345" value={formUsr.telefono} onChange={e => setFormUsr(p => ({ ...p, telefono: e.target.value }))} /></Field>
            
            {!editandoUsuario && (
              <Field label="Contraseña" required><Input type="password" placeholder="Mínimo 6 caracteres" value={formUsr.contrasena} onChange={e => setFormUsr(p => ({ ...p, contrasena: e.target.value }))} /></Field>
            )}
            
            <Field label="Rol" required>
              <select value={formUsr.rol} onChange={e => setFormUsr(p => ({ ...p, rol: e.target.value }))} className={SELECT_CLASS}>
                <option value="cajero">Cajero</option>
                <option value="bodeguero">Bodeguero</option>
                <option value="contador">Contador</option>
                <option value="gerente_sucursal">Gerente Sucursal</option>
                <option value="gerente_general">Gerente General</option>
                <option value="super_admin">Super Admin</option>
              </select>
            </Field>
            
            {formUsr.rol === 'bodeguero' && (
              <Field label="Asignar a Almacén">
                <select value={formUsr.almacen_id} onChange={e => setFormUsr(p => ({ ...p, almacen_id: e.target.value }))} className={SELECT_CLASS}>
                  <option value="">— Seleccionar almacén —</option>
                  {(editandoUsuario ? almacenes : almacenes.filter(a => !a.responsable_id)).map(a => (
                    <option key={a.id} value={a.id}>{a.nombre} ({a.tipo})</option>
                  ))}
                </select>
              </Field>
            )}
            
            {formUsr.rol === 'gerente_sucursal' && (
              <Field label="Asignar a Sucursal">
                <select value={formUsr.sucursal_id} onChange={e => setFormUsr(p => ({ ...p, sucursal_id: e.target.value }))} className={SELECT_CLASS}>
                  <option value="">— Seleccionar sucursal —</option>
                  {(editandoUsuario ? sucursales : sucursales.filter(s => !s.gerente_id)).map(s => (
                    <option key={s.id} value={s.id}>{s.nombre}</option>
                  ))}
                </select>
              </Field>
            )}
            
            <div className="flex gap-2 pt-2">
              <Button onClick={guardarUsuario} disabled={savingUsr} className="flex-1 bg-blue-600 hover:bg-blue-700">
                {savingUsr && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {savingUsr ? 'Guardando...' : (editandoUsuario ? 'Actualizar' : 'Guardar')}
              </Button>
              <Button variant="outline" onClick={() => { setModalUsr(false); setAlertUsr(null); setEditandoUsuario(null); }} className="flex-1">Cancelar</Button>
            </div>
          </div>
        </Modal>
      )}

      {/* CONFIRM MODAL */}
      {confirmModal && (
        <ConfirmModal
          title="Eliminar Usuario"
          message="¿Estás seguro de que deseas eliminar este usuario? Esta acción no se puede deshacer."
          onConfirm={() => eliminarUsuario(confirmModal.userId)}
          onClose={() => setConfirmModal(null)}
        />
      )}
    </div>
  );
}