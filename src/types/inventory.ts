export type TabId =
  | 'tablero'
  | 'pos'
  | 'cotizaciones'
  | 'catalogo'
  | 'kardex'
  | 'compras'
  | 'ventas'
  | 'clientes'
  | 'finanzas'
  | 'equipo'
  | 'auditoria';

export type TigreLinea =
  | 'Agua Fría Soldable'
  | 'Alcantarillado y Desagüe'
  | 'Roscable Alta Presión'
  | 'Termofusión PPR'
  | 'Eléctrico Conduit'
  | 'Riego Agrícola'
  | 'Conexiones y Válvulas'
  | 'Pegamentos y Selladores';

export type ProductTipo = 'tubo' | 'accesorio' | 'adhesivo';

export type SaleUnitMode = 'barra' | 'metro' | 'pieza';

export type WarehouseId = 'almacen-central' | 'sucursal-el-alto' | 'patio-norte';

export interface TigreProduct {
  id: string;
  sku: string;
  nombre: string;
  linea: TigreLinea;
  tipo: ProductTipo;
  diametroNominal: string; // e.g. '1/2" (20 mm)' or '4" (110 mm)'
  presionClase: string; // e.g. 'Clase 10 / PN10', 'Serie Normal SN2', 'PN20'
  longitudBarraM: number | null; // 6 or 4 for pipes, null for fittings/glue
  colorTubo: string; // 'Marrón', 'Blanco', 'Gris', 'Verde', 'Naranja', 'Azul'
  ubicacionAlmacen: string; // e.g. 'Patio Tubos A-01'
  almacenId: WarehouseId;
  unidadBase: string; // 'Barra 6m', 'Barra 4m', 'Pieza', 'Envase'
  precioCompraBs: number;
  precioVentaBs: number; // Price per barra / pieza
  precioMetroBs: number | null; // Optional linear meter price for pipes
  stockUnidades: number; // In barras / piezas (can be fractional if sold by meter)
  stockMinimo: number;
  activo: boolean;
  updatedAt: string;
}

export interface ClientObra {
  id: string;
  nombre: string;
  tipo: 'Ferretería' | 'Constructora' | 'Plomero / Instalador' | 'Cooperativa / Agrícola' | 'Particular';
  nitCi: string;
  telefono: string;
  ciudad: string;
  direccionObra: string;
  limiteCreditoBs: number;
  saldoPendienteBs: number;
  totalCompradoBs: number;
  createdAt: string;
}

export interface CartItem {
  productId: string;
  sku: string;
  nombre: string;
  diametroNominal: string;
  presionClase: string;
  tipo: ProductTipo;
  unitMode: SaleUnitMode;
  longitudBarraM: number | null;
  cantidad: number; // Number of bars, meters, or pieces
  precioUnitarioBs: number;
  subtotalBs: number;
}

export type PaymentMethod = 'Efectivo Bs' | 'QR Simple' | 'Transferencia' | 'Crédito Obra';

export interface SaleRecord {
  id: string;
  numero: string; // e.g. 'V-000142'
  fecha: string;
  clienteId: string;
  clienteNombre: string;
  clienteNit: string;
  vendedor: string;
  metodoPago: PaymentMethod;
  almacenId: WarehouseId;
  items: CartItem[];
  descuentoBs: number;
  subtotalBs: number;
  totalBs: number;
  estado: 'Completada' | 'Anulada';
  observaciones?: string;
}

export interface QuoteRecord {
  id: string;
  numero: string; // e.g. 'COT-2026-0084'
  fecha: string;
  validezDias: number;
  clienteId: string;
  clienteNombre: string;
  clienteNit: string;
  obraReferencia: string;
  vendedor: string;
  items: CartItem[];
  descuentoBs: number;
  subtotalBs: number;
  totalBs: number;
  estado: 'Pendiente' | 'Aprobada' | 'Convertida' | 'Vencida';
  notas: string;
}

export type KardexType =
  | 'Entrada Compra'
  | 'Salida Venta'
  | 'Traspaso Salida'
  | 'Traspaso Entrada'
  | 'Corte de Barra'
  | 'Ajuste Inventario'
  | 'Anulación Venta';

export interface KardexMovement {
  id: string;
  fecha: string;
  productId: string;
  sku: string;
  productoNombre: string;
  tipo: KardexType;
  almacenOrigen: string;
  almacenDestino?: string;
  cantidadDelta: number; // positive or negative in base units
  stockAnterior: number;
  stockNuevo: number;
  referencia: string;
  usuario: string;
  motivo: string;
}

export interface PurchaseItem {
  productId: string;
  sku: string;
  nombre: string;
  cantidad: number;
  costoUnitarioBs: number;
  subtotalBs: number;
}

export interface PurchaseRecord {
  id: string;
  numeroGuia: string;
  fecha: string;
  proveedor: string;
  almacenDestino: WarehouseId;
  items: PurchaseItem[];
  totalBs: number;
  estado: 'Recibida' | 'Pendiente';
  registradoPor: string;
}

export interface FinanceMovement {
  id: string;
  fecha: string;
  tipo: 'Ingreso' | 'Egreso';
  categoria: 'Venta Mostrador' | 'Compra Fábrica TIGRE' | 'Flete y Transporte' | 'Operación Almacén' | 'Cobro Crédito';
  descripcion: string;
  metodo: string;
  montoBs: number;
  referencia: string;
}

export type StaffRole = 'Admin' | 'Vendedor Mostrador' | 'Almacenero' | 'Cotizador Obras';

export interface StaffMember {
  id: string;
  nombre: string;
  cargo: StaffRole;
  email: string;
  sucursal: string;
  activo: boolean;
  ultimoAcceso: string;
}

export interface AuditEntry {
  id: string;
  fecha: string;
  usuario: string;
  rol: StaffRole;
  modulo: string;
  accion: string;
  detalle: string;
}

export type PeriodFilter = 'dia' | 'semana' | 'mes' | 'bimestre' | 'trimestre' | 'anio';
