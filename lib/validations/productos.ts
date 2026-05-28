import { z } from 'zod';

export const productoSchema = z.object({
  nombre: z.string().min(2, 'Nombre debe tener al menos 2 caracteres').max(255),
  descripcion: z.string().optional(),
  sku: z.string().min(1, 'SKU es requerido').max(100),
  codigo_barras: z.string().optional(),
  categoria_id: z.string().uuid('Categoría inválida'),
  unidad_id: z.string().uuid('Unidad inválida'),
  activo: z.boolean().default(true),
});

export const presentacionSchema = z.object({
  nombre: z.string().min(1, 'Nombre de presentación es requerido'),
  cantidad: z.number().min(0.1, 'Cantidad debe ser mayor a 0'),
  unidad_id: z.string().uuid('Unidad inválida'),
  precio_compra: z.number().min(0, 'Precio de compra no puede ser negativo'),
  precio_venta: z.number().min(0, 'Precio de venta no puede ser negativo'),
  impuesto_id: z.string().uuid().optional(),
  activo: z.boolean().default(true),
});

export const categoriaSchema = z.object({
  nombre: z.string().min(2, 'Nombre debe tener al menos 2 caracteres'),
  descripcion: z.string().optional(),
  activo: z.boolean().default(true),
});

export type ProductoInput = z.infer<typeof productoSchema>;
export type PresentacionInput = z.infer<typeof presentacionSchema>;
export type CategoriaInput = z.infer<typeof categoriaSchema>;
