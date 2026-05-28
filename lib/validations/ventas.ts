import { z } from 'zod';
import { PaymentMethod } from '../types/database';

export const ventaDetalleSchema = z.object({
  presentacion_id: z.string().uuid('Presentación inválida'),
  cantidad: z.number().min(1, 'Cantidad debe ser mayor a 0'),
  precio_unitario: z.number().min(0, 'Precio no puede ser negativo'),
});

export const ventaSchema = z.object({
  sucursal_id: z.string().uuid('Sucursal inválida'),
  cliente_id: z.string().uuid().optional(),
  detalles: z.array(ventaDetalleSchema).min(1, 'Debe agregar al menos un producto'),
  descuento: z.number().min(0, 'Descuento no puede ser negativo').default(0),
  pagos: z.array(z.object({
    metodo: z.enum(['efectivo', 'tarjeta_debito', 'tarjeta_credito', 'cheque', 'transferencia', 'otro']),
    monto: z.number().min(0, 'Monto no puede ser negativo'),
    referencia: z.string().optional(),
  })).min(1, 'Debe agregar al menos un método de pago'),
  observaciones: z.string().optional(),
});

export const clienteSchema = z.object({
  nombre: z.string().min(2, 'Nombre debe tener al menos 2 caracteres'),
  rut: z.string().optional(),
  email: z.string().email().optional(),
  telefono: z.string().optional(),
  direccion: z.string().optional(),
});

export type VentaDetalleInput = z.infer<typeof ventaDetalleSchema>;
export type VentaInput = z.infer<typeof ventaSchema>;
export type ClienteInput = z.infer<typeof clienteSchema>;
