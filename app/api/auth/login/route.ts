import { NextRequest, NextResponse } from 'next/server';
import { loginSchema } from '@/lib/validations/auth';
import { generateToken } from '@/lib/auth/utils';
import { AuthUser } from '@/lib/types/database';
import { createClient } from '@/lib/supabase/server';
import bcrypt from 'bcryptjs';

export async function POST(request: NextRequest) {
  // 👇 Agrega esto temporalmente
  console.log('🔍 SUPABASE_URL:', process.env.NEXT_PUBLIC_SUPABASE_URL)
  console.log('🔍 ANON_KEY existe:', !!process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY)
  
  try {
    const body = await request.json();
    
    // Validar input
    const result = loginSchema.safeParse(body);
    if (!result.success) {
      return NextResponse.json(
        { error: result.error.issues[0]?.message || 'Datos inválidos' },
        { status: 400 }
      );
    }

    const { email, contrasena } = result.data;

    // Crear cliente de Supabase
    const supabase = await createClient();
    

    // Buscar usuario en Supabase
    const { data: usuario, error: userError } = await supabase
      .from('usuarios')
      .select('id, email, nombre, apellido, rol, tenant_id, contrasena_hash, activo')
      .eq('email', email)
      .single();
      console.log('👤 Usuario encontrado:', usuario)  
    console.log('❌ Error Supabase:', userError) 

    if (userError || !usuario) {
      console.log('[v0] Usuario no encontrado:', email);
      return NextResponse.json(
        { error: 'Email o contraseña incorrectos' },
        { status: 401 }
      );
    }

    // Verificar que el usuario está activo
    if (!usuario.activo) {
      return NextResponse.json(
        { error: 'Usuario inactivo. Contacta al administrador' },
        { status: 401 }
      );
    }

    // Verificar contraseña con bcrypt
    const passwordMatch = await bcrypt.compare(contrasena, usuario.contrasena_hash);
    if (!passwordMatch) {
      console.log('[v0] Contraseña incorrecta para:', email);
      return NextResponse.json(
        { error: 'Email o contraseña incorrectos' },
        { status: 401 }
      );
    }

    // Generar token JWT
    const user: Omit<AuthUser, 'iat' | 'exp'> = {
      id: usuario.id,
      email: usuario.email,
      nombre: usuario.nombre,
      apellido: usuario.apellido,
      rol: usuario.rol as any,
      tenant_id: usuario.tenant_id,
    };

    const token = generateToken(user);

    // Crear response
    const response = NextResponse.json({
      success: true,
      user: {
        id: usuario.id,
        email: usuario.email,
        nombre: usuario.nombre,
        apellido: usuario.apellido,
        rol: usuario.rol,
        tenant_id: usuario.tenant_id,
      },
      message: 'Login exitoso',
    });

    // Establecer token en cookie HttpOnly
    response.cookies.set('auth_token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60, // 7 días
    });

    return response;
  } catch (error) {
    console.error('[v0] Login error:', error);
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    );
  }
}
