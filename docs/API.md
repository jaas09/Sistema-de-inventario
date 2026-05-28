# Documentación de API

## Base URL

```
http://localhost:3000/api
```

## Autenticación

Las solicitudes requieren un token JWT en las cookies:

```
Cookie: auth_token=<tu-token-jwt>
```

O en el header:

```
Authorization: Bearer <tu-token-jwt>
```

## Endpoints

### Autenticación

#### Login

```
POST /auth/login
Content-Type: application/json

{
  "email": "admin@test.com",
  "contrasena": "password123"
}
```

**Response (200):**
```json
{
  "success": true,
  "user": {
    "id": "123",
    "email": "admin@test.com",
    "nombre": "Admin",
    "apellido": "System",
    "rol": "super_admin",
    "tenant_id": "demo-tenant"
  },
  "message": "Login exitoso"
}
```

#### Obtener Usuario Actual

```
GET /auth/me
```

**Response (200):**
```json
{
  "user": {
    "id": "123",
    "email": "admin@test.com",
    "nombre": "Admin",
    "apellido": "System",
    "rol": "super_admin",
    "tenant_id": "demo-tenant"
  }
}
```

#### Logout

```
POST /auth/logout
```

**Response (200):**
```json
{
  "success": true
}
```

### Productos (Próximamente)

#### Listar Productos

```
GET /productos?page=1&limit=10&categoria_id=<id>&busqueda=<texto>
```

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "nombre": "Aceite de Oliva",
      "sku": "ACE-OLI-001",
      "categoria_id": "uuid",
      "imagen_url": "https://...",
      "activo": true
    }
  ],
  "total": 100,
  "page": 1,
  "limit": 10
}
```

#### Crear Producto

```
POST /productos
Content-Type: application/json

{
  "nombre": "Aceite de Oliva Extra Virgen",
  "sku": "ACE-OLI-001",
  "categoria_id": "uuid",
  "unidad_id": "uuid",
  "descripcion": "Aceite de oliva premium"
}
```

#### Obtener Producto

```
GET /productos/:id
```

#### Actualizar Producto

```
PUT /productos/:id
Content-Type: application/json

{
  "nombre": "Nuevo nombre",
  "descripcion": "Nueva descripción"
}
```

#### Eliminar Producto

```
DELETE /productos/:id
```

### Ventas (Próximamente)

#### Crear Venta

```
POST /ventas
Content-Type: application/json

{
  "sucursal_id": "uuid",
  "cliente_id": "uuid (opcional)",
  "detalles": [
    {
      "presentacion_id": "uuid",
      "cantidad": 2,
      "precio_unitario": 100.50
    }
  ],
  "descuento": 0,
  "pagos": [
    {
      "metodo": "efectivo",
      "monto": 200.00
    }
  ]
}
```

**Response (201):**
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "numero_factura": "FAC-001",
    "total": 200.00,
    "estado": "completada"
  }
}
```

#### Listar Ventas

```
GET /ventas?sucursal_id=<id>&desde=<fecha>&hasta=<fecha>
```

### Stock (Próximamente)

#### Obtener Stock

```
GET /stock?almacen_id=<id>&producto_id=<id>
```

#### Ajustar Stock

```
POST /stock/ajustes
Content-Type: application/json

{
  "almacen_id": "uuid",
  "presentacion_id": "uuid",
  "cantidad": 10,
  "concepto": "Ingreso por compra"
}
```

### Transferencias (Próximamente)

#### Crear Transferencia

```
POST /transferencias
Content-Type: application/json

{
  "almacen_origen_id": "uuid",
  "almacen_destino_id": "uuid",
  "detalles": [
    {
      "presentacion_id": "uuid",
      "cantidad": 5
    }
  ]
}
```

## Códigos de Error

| Código | Descripción |
|--------|-------------|
| 400 | Solicitud inválida |
| 401 | No autenticado |
| 403 | No autorizado |
| 404 | Recurso no encontrado |
| 500 | Error interno del servidor |

## Ejemplo de Respuesta de Error

```json
{
  "error": "Email o contraseña incorrectos",
  "message": "Error en login"
}
```

## Validaciones

Todos los inputs se validan con Zod antes de procesarse. Los errores de validación incluyen detalles específicos:

```json
{
  "error": "Email inválido"
}
```

## Rate Limiting

- Actualmente sin límite (agregar en producción)
- Recomendado: 100 req/min por IP

## CORS

- Configurado automáticamente en Next.js
- En producción, configurar dominios permitidos en Supabase

## WebSockets (Futuro)

Proximamente soportaremos actualizaciones en tiempo real con WebSockets para:
- Stock actualizado
- Ventas registradas
- Notificaciones de transferencias
