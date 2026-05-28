# PASOS SIGUIENTES - Construir Página por Página

Una vez que el LOGIN funcione (pasos en `SETUP_SUPABASE_AHORA.md`), seguiremos estos pasos.

---

## Orden de Construcción

### FASE 1: Recepción de Productos (Almacén)
**Para quién:** Bodeguero/Almacenero
**Qué es:** Registrar productos nuevos que llegan del proveedor

**Pasos que daremos:**
1. Crear página `/productos/nuevo`
2. Formulario para llenar datos del producto
3. Validar datos
4. Guardar en Supabase tabla `productos`
5. Ver lista de productos guardados

**Tiempo estimado:** 30 minutos

---

### FASE 2: Listar Productos
**Para quién:** Todos
**Qué es:** Ver todos los productos del sistema

**Pasos que daremos:**
1. Crear página `/productos`
2. Obtener lista de Supabase
3. Mostrar en tabla
4. Buscar por nombre
5. Botones para editar/eliminar

**Tiempo estimado:** 20 minutos

---

### FASE 3: Sistema de Caja (POS)
**Para quién:** Cajero
**Qué es:** Registrar las ventas

**Pasos que daremos:**
1. Crear página `/ventas/caja`
2. Buscador de productos
3. Carrito de compra
4. Cálculo de total
5. Métodos de pago
6. Guardar en tabla `ventas`

**Tiempo estimado:** 45 minutos

---

### FASE 4: Inventario
**Para quién:** Gerente
**Qué es:** Ver stock y alertas

**Pasos que daremos:**
1. Crear página `/inventario`
2. Ver stock por producto
3. Alertas de bajo stock
4. Productos próximos a vencer
5. Ajustar cantidades

**Tiempo estimado:** 30 minutos

---

### FASE 5: Configuración
**Para quién:** Admin
**Qué es:** Crear sucursales, almacenes, usuarios

**Pasos que daremos:**
1. Página `/configuracion`
2. Crear sucursales
3. Crear almacenes
4. Crear usuarios
5. Asignar roles

**Tiempo estimado:** 60 minutos

---

## El Plan Exacto Que Seguiremos

### DÍA 1 (Hoy)
✅ Login funciona
✅ Entiendes la estructura

### DÍA 2 (Mañana)
- [ ] Crear página de Recepción de Productos
- [ ] Crear un producto de prueba
- [ ] Verlo en lista

### DÍA 3
- [ ] Sistema de Caja
- [ ] Hacer una venta de prueba

### DÍA 4
- [ ] Inventario
- [ ] Configuración básica

---

## Cómo Procederemos

Para cada página, te daré:

### 1. Explicación Clara
"Esta página es para que el bodeguero registre productos nuevos"

### 2. Estructura SQL
```sql
-- Si es necesario, crearemos tablas
CREATE TABLE...
```

### 3. Código de la Página
```tsx
// Página completa lista para copiar y pegar
export default function...
```

### 4. API Endpoint
```ts
// Para guardar/traer datos
export async function POST...
```

### 5. Instrucciones Paso a Paso
- Abre este archivo
- Copia este código
- Pega en esta carpeta
- Guarda

### 6. Cómo Probar
- Abre el navegador
- Ve a esta URL
- Haz esto...

---

## Reglas

1. **Una página a la vez** - No pasamos a la siguiente hasta que funcione
2. **Conexión Supabase real** - Todo guarda en tu BD real
3. **Paso a paso** - Explico cada línea si lo necesitas
4. **Pruebas** - Probamos cada cosa antes de continuar

---

## Resumen

**Ahora:**
- [ ] Haz los pasos de `SETUP_SUPABASE_AHORA.md`
- [ ] Avísame cuando el login funcione

**Luego:**
- Te doy el código para Recepción de Productos
- Te doy el código para Listar Productos
- Y así sucesivamente

---

## ¿Listo?

1. Abre `SETUP_SUPABASE_AHORA.md`
2. Sigue los 6 pasos
3. Avísame cuando funcione el login
4. Pasamos a la FASE 1
