import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  INITIAL_AUDIT,
  INITIAL_CLIENTS,
  INITIAL_FINANCES,
  INITIAL_KARDEX,
  INITIAL_PRODUCTS,
  INITIAL_PURCHASES,
  INITIAL_QUOTES,
  INITIAL_SALES,
  INITIAL_STAFF,
  WAREHOUSES,
} from '../data/seedData';
import {
  AuditEntry,
  CartItem,
  ClientObra,
  FinanceMovement,
  KardexMovement,
  PaymentMethod,
  PurchaseItem,
  PurchaseRecord,
  QuoteRecord,
  SaleRecord,
  StaffMember,
  TigreLinea,
  TigreProduct,
  WarehouseId,
} from '../types/inventory';

const STORAGE_KEY = 'tigre_bolivia_erp_v1';

interface PersistedState {
  products: TigreProduct[];
  clients: ClientObra[];
  sales: SaleRecord[];
  quotes: QuoteRecord[];
  kardex: KardexMovement[];
  purchases: PurchaseRecord[];
  finances: FinanceMovement[];
  staff: StaffMember[];
  audit: AuditEntry[];
  activeStaffId: string;
  darkMode: boolean;
}

interface ToastMessage {
  id: string;
  text: string;
  type: 'success' | 'error' | 'info';
}

interface InventoryContextValue extends PersistedState {
  activeUser: StaffMember;
  toasts: ToastMessage[];
  dismissToast: (id: string) => void;
  notify: (text: string, type?: 'success' | 'error' | 'info') => void;
  toggleDarkMode: () => void;
  setActiveStaffId: (id: string) => void;
  saveProduct: (product: Omit<TigreProduct, 'id' | 'updatedAt'> & { id?: string }) => void;
  deleteProduct: (id: string) => void;
  registerSale: (payload: {
    clienteId: string;
    metodoPago: PaymentMethod;
    almacenId: WarehouseId;
    items: CartItem[];
    descuentoBs: number;
    observaciones?: string;
  }) => SaleRecord | null;
  voidSale: (saleId: string) => void;
  saveQuote: (payload: {
    id?: string;
    clienteId: string;
    obraReferencia: string;
    validezDias: number;
    items: CartItem[];
    descuentoBs: number;
    notas: string;
  }) => QuoteRecord;
  convertQuoteToSale: (quoteId: string, metodoPago: PaymentMethod) => SaleRecord | null;
  deleteQuote: (quoteId: string) => void;
  registerKardexAdjustment: (payload: {
    productId: string;
    tipo: 'Traspaso Salida' | 'Ajuste Inventario' | 'Corte de Barra';
    cantidadDelta: number;
    almacenDestino?: string;
    motivo: string;
  }) => void;
  registerPurchase: (payload: {
    numeroGuia: string;
    proveedor: string;
    almacenDestino: WarehouseId;
    items: PurchaseItem[];
  }) => void;
  saveClient: (client: Omit<ClientObra, 'id' | 'createdAt' | 'totalCompradoBs'> & { id?: string }) => void;
  registerClientPayment: (clientId: string, montoBs: number) => void;
  addFinanceMovement: (mov: Omit<FinanceMovement, 'id' | 'fecha'>) => void;
  saveStaffMember: (member: Omit<StaffMember, 'id' | 'ultimoAcceso'> & { id?: string }) => void;
  resetDemoData: () => void;
  catalogLineFilter: TigreLinea | 'Todas';
  setCatalogLineFilter: (line: TigreLinea | 'Todas') => void;
  catalogLowStockOnly: boolean;
  setCatalogLowStockOnly: (val: boolean) => void;
}

const defaultState: PersistedState = {
  products: INITIAL_PRODUCTS,
  clients: INITIAL_CLIENTS,
  sales: INITIAL_SALES,
  quotes: INITIAL_QUOTES,
  kardex: INITIAL_KARDEX,
  purchases: INITIAL_PURCHASES,
  finances: INITIAL_FINANCES,
  staff: INITIAL_STAFF,
  audit: INITIAL_AUDIT,
  activeStaffId: INITIAL_STAFF[0].id,
  darkMode: false,
};

function loadInitialState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultState;
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    return {
      ...defaultState,
      ...parsed,
      products: Array.isArray(parsed.products) && parsed.products.length > 0 ? parsed.products : defaultState.products,
      staff: Array.isArray(parsed.staff) && parsed.staff.length > 0 ? parsed.staff : defaultState.staff,
    };
  } catch {
    return defaultState;
  }
}

const InventoryContext = createContext<InventoryContextValue | null>(null);

export const InventoryProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<PersistedState>(loadInitialState);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [catalogLineFilter, setCatalogLineFilter] = useState<TigreLinea | 'Todas'>('Todas');
  const [catalogLowStockOnly, setCatalogLowStockOnly] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota issues
    }
  }, [state]);

  useEffect(() => {
    const root = document.documentElement;
    if (state.darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [state.darkMode]);

  const activeUser = state.staff.find((s) => s.id === state.activeStaffId) ?? state.staff[0];

  const notify = (text: string, type: 'success' | 'error' | 'info' = 'success') => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, text, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  };

  const dismissToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const toggleDarkMode = () => {
    setState((prev) => ({ ...prev, darkMode: !prev.darkMode }));
  };

  const setActiveStaffId = (id: string) => {
    setState((prev) => {
      const target = prev.staff.find((s) => s.id === id);
      if (!target) return prev;
      return {
        ...prev,
        activeStaffId: id,
        staff: prev.staff.map((s) => (s.id === id ? { ...s, ultimoAcceso: new Date().toISOString() } : s)),
      };
    });
  };

  const getWarehouseName = (id: WarehouseId) =>
    WAREHOUSES.find((w) => w.id === id)?.nombre ?? 'Almacén Central';

  const saveProduct = (payload: Omit<TigreProduct, 'id' | 'updatedAt'> & { id?: string }) => {
    const nowIso = new Date().toISOString();
    setState((prev) => {
      const isEdit = Boolean(payload.id);
      const existing = isEdit ? prev.products.find((p) => p.id === payload.id) : undefined;
      const product: TigreProduct = {
        ...payload,
        id: payload.id ?? `prod-${Date.now()}`,
        updatedAt: nowIso,
      };
      const products = isEdit
        ? prev.products.map((p) => (p.id === product.id ? product : p))
        : [product, ...prev.products];

      const auditEntry: AuditEntry = {
        id: `aud-${Date.now()}`,
        fecha: nowIso,
        usuario: activeUser.nombre,
        rol: activeUser.cargo,
        modulo: 'Catálogo',
        accion: isEdit ? 'Producto Actualizado' : 'Nuevo Producto TIGRE',
        detalle: `${product.sku} · ${product.nombre} (Bs ${product.precioVentaBs.toFixed(2)})`,
      };

      const kardex = [...prev.kardex];
      if (!isEdit && product.stockUnidades > 0) {
        kardex.unshift({
          id: `kar-${Date.now()}`,
          fecha: nowIso,
          productId: product.id,
          sku: product.sku,
          productoNombre: product.nombre,
          tipo: 'Ajuste Inventario',
          almacenOrigen: getWarehouseName(product.almacenId),
          cantidadDelta: product.stockUnidades,
          stockAnterior: 0,
          stockNuevo: product.stockUnidades,
          referencia: 'ALTA-CAT',
          usuario: activeUser.nombre,
          motivo: 'Stock inicial al crear ítem en catálogo',
        });
      } else if (existing && existing.stockUnidades !== product.stockUnidades) {
        kardex.unshift({
          id: `kar-${Date.now()}`,
          fecha: nowIso,
          productId: product.id,
          sku: product.sku,
          productoNombre: product.nombre,
          tipo: 'Ajuste Inventario',
          almacenOrigen: getWarehouseName(product.almacenId),
          cantidadDelta: Number((product.stockUnidades - existing.stockUnidades).toFixed(2)),
          stockAnterior: existing.stockUnidades,
          stockNuevo: product.stockUnidades,
          referencia: 'EDICION-CAT',
          usuario: activeUser.nombre,
          motivo: 'Modificación manual de existencia desde catálogo',
        });
      }

      return {
        ...prev,
        products,
        kardex,
        audit: [auditEntry, ...prev.audit],
      };
    });
    notify(payload.id ? 'Producto actualizado en el catálogo.' : 'Producto agregado al catálogo TIGRE.');
  };

  const deleteProduct = (id: string) => {
    setState((prev) => {
      const target = prev.products.find((p) => p.id === id);
      if (!target) return prev;
      return {
        ...prev,
        products: prev.products.filter((p) => p.id !== id),
        audit: [
          {
            id: `aud-${Date.now()}`,
            fecha: new Date().toISOString(),
            usuario: activeUser.nombre,
            rol: activeUser.cargo,
            modulo: 'Catálogo',
            accion: 'Producto Eliminado',
            detalle: `Se retiró ${target.sku} (${target.nombre}).`,
          },
          ...prev.audit,
        ],
      };
    });
    notify('Producto eliminado del catálogo.', 'info');
  };

  const registerSale = (payload: {
    clienteId: string;
    metodoPago: PaymentMethod;
    almacenId: WarehouseId;
    items: CartItem[];
    descuentoBs: number;
    observaciones?: string;
  }): SaleRecord | null => {
    if (payload.items.length === 0) {
      notify('Agrega al menos un producto al carrito.', 'error');
      return null;
    }
    const nowIso = new Date().toISOString();
    const client = state.clients.find((c) => c.id === payload.clienteId) ?? {
      id: 'consumidor-final',
      nombre: 'Cliente Mostrador / Particular',
      nitCi: '0',
    };
    const subtotalBs = payload.items.reduce((acc, item) => acc + item.subtotalBs, 0);
    const descuentoBs = Math.min(subtotalBs, Math.max(0, payload.descuentoBs));
    const totalBs = Math.max(0, Number((subtotalBs - descuentoBs).toFixed(2)));
    const nextNum = 101 + state.sales.length;
    const numero = `V-${String(nextNum).padStart(6, '0')}`;

    const sale: SaleRecord = {
      id: `sale-${Date.now()}`,
      numero,
      fecha: nowIso,
      clienteId: client.id,
      clienteNombre: client.nombre,
      clienteNit: client.nitCi,
      vendedor: activeUser.nombre,
      metodoPago: payload.metodoPago,
      almacenId: payload.almacenId,
      items: payload.items,
      descuentoBs,
      subtotalBs: Number(subtotalBs.toFixed(2)),
      totalBs,
      estado: 'Completada',
      observaciones: payload.observaciones,
    };

    setState((prev) => {
      const newKardex: KardexMovement[] = [];
      const updatedProducts = prev.products.map((prod) => {
        const lines = payload.items.filter((i) => i.productId === prod.id);
        if (lines.length === 0) return prod;
        const deltaUnits = lines.reduce((sum, item) => {
          if (item.unitMode === 'metro' && prod.longitudBarraM && prod.longitudBarraM > 0) {
            return sum + item.cantidad / prod.longitudBarraM;
          }
          return sum + item.cantidad;
        }, 0);
        const roundedDelta = Number(deltaUnits.toFixed(2));
        const stockAnterior = prod.stockUnidades;
        const stockNuevo = Math.max(0, Number((stockAnterior - roundedDelta).toFixed(2)));
        newKardex.push({
          id: `kar-${Date.now()}-${prod.id}`,
          fecha: nowIso,
          productId: prod.id,
          sku: prod.sku,
          productoNombre: prod.nombre,
          tipo: 'Salida Venta',
          almacenOrigen: getWarehouseName(payload.almacenId),
          cantidadDelta: -roundedDelta,
          stockAnterior,
          stockNuevo,
          referencia: numero,
          usuario: activeUser.nombre,
          motivo: `Venta ${payload.metodoPago} — ${client.nombre}`,
        });
        return { ...prod, stockUnidades: stockNuevo, updatedAt: nowIso };
      });

      const updatedClients = prev.clients.map((c) => {
        if (c.id !== client.id) return c;
        return {
          ...c,
          totalCompradoBs: Number((c.totalCompradoBs + totalBs).toFixed(2)),
          saldoPendienteBs:
            payload.metodoPago === 'Crédito Obra'
              ? Number((c.saldoPendienteBs + totalBs).toFixed(2))
              : c.saldoPendienteBs,
        };
      });

      const financeEntry: FinanceMovement[] =
        payload.metodoPago === 'Crédito Obra'
          ? []
          : [
              {
                id: `fin-${Date.now()}`,
                fecha: nowIso,
                tipo: 'Ingreso',
                categoria: 'Venta Mostrador',
                descripcion: `Venta ${numero} — ${client.nombre}`,
                metodo: payload.metodoPago,
                montoBs: totalBs,
                referencia: numero,
              },
            ];

      return {
        ...prev,
        products: updatedProducts,
        clients: updatedClients,
        sales: [sale, ...prev.sales],
        kardex: [...newKardex, ...prev.kardex],
        finances: [...financeEntry, ...prev.finances],
        audit: [
          {
            id: `aud-${Date.now()}`,
            fecha: nowIso,
            usuario: activeUser.nombre,
            rol: activeUser.cargo,
            modulo: 'POS Mostrador',
            accion: 'Venta Registrada',
            detalle: `Emitió ${numero} por Bs ${totalBs.toFixed(2)} (${payload.metodoPago}).`,
          },
          ...prev.audit,
        ],
      };
    });

    notify(`Venta ${numero} registrada por Bs ${totalBs.toFixed(2)}.`);
    return sale;
  };

  const voidSale = (saleId: string) => {
    const target = state.sales.find((s) => s.id === saleId);
    if (!target || target.estado === 'Anulada') return;
    const nowIso = new Date().toISOString();

    setState((prev) => {
      const revertKardex: KardexMovement[] = [];
      const updatedProducts = prev.products.map((prod) => {
        const lines = target.items.filter((i) => i.productId === prod.id);
        if (lines.length === 0) return prod;
        const deltaUnits = lines.reduce((sum, item) => {
          if (item.unitMode === 'metro' && prod.longitudBarraM && prod.longitudBarraM > 0) {
            return sum + item.cantidad / prod.longitudBarraM;
          }
          return sum + item.cantidad;
        }, 0);
        const roundedDelta = Number(deltaUnits.toFixed(2));
        const stockAnterior = prod.stockUnidades;
        const stockNuevo = Number((stockAnterior + roundedDelta).toFixed(2));
        revertKardex.push({
          id: `kar-void-${Date.now()}-${prod.id}`,
          fecha: nowIso,
          productId: prod.id,
          sku: prod.sku,
          productoNombre: prod.nombre,
          tipo: 'Anulación Venta',
          almacenOrigen: getWarehouseName(target.almacenId),
          cantidadDelta: roundedDelta,
          stockAnterior,
          stockNuevo,
          referencia: target.numero,
          usuario: activeUser.nombre,
          motivo: `Reversión de stock por anulación de ${target.numero}`,
        });
        return { ...prod, stockUnidades: stockNuevo, updatedAt: nowIso };
      });

      return {
        ...prev,
        products: updatedProducts,
        sales: prev.sales.map((s) => (s.id === saleId ? { ...s, estado: 'Anulada' } : s)),
        kardex: [...revertKardex, ...prev.kardex],
        finances: [
          {
            id: `fin-void-${Date.now()}`,
            fecha: nowIso,
            tipo: 'Egreso',
            categoria: 'Operación Almacén',
            descripcion: `Anulación comprobante ${target.numero}`,
            metodo: target.metodoPago,
            montoBs: target.totalBs,
            referencia: target.numero,
          },
          ...prev.finances,
        ],
        audit: [
          {
            id: `aud-void-${Date.now()}`,
            fecha: nowIso,
            usuario: activeUser.nombre,
            rol: activeUser.cargo,
            modulo: 'Historial Ventas',
            accion: 'Venta Anulada',
            detalle: `Se anuló ${target.numero} (Bs ${target.totalBs.toFixed(2)}) y se repuso stock.`,
          },
          ...prev.audit,
        ],
      };
    });

    notify(`Venta ${target.numero} anulada y stock reintegrado.`, 'info');
  };

  const saveQuote = (payload: {
    id?: string;
    clienteId: string;
    obraReferencia: string;
    validezDias: number;
    items: CartItem[];
    descuentoBs: number;
    notas: string;
  }): QuoteRecord => {
    const nowIso = new Date().toISOString();
    const client = state.clients.find((c) => c.id === payload.clienteId) ?? {
      id: 'consumidor-final',
      nombre: 'Cliente Mostrador',
      nitCi: '0',
    };
    const subtotalBs = payload.items.reduce((acc, i) => acc + i.subtotalBs, 0);
    const descuentoBs = Math.min(subtotalBs, Math.max(0, payload.descuentoBs));
    const totalBs = Math.max(0, Number((subtotalBs - descuentoBs).toFixed(2)));
    const existing = payload.id ? state.quotes.find((q) => q.id === payload.id) : undefined;
    const numero =
      existing?.numero ?? `COT-2026-${String(41 + state.quotes.length).padStart(4, '0')}`;

    const quote: QuoteRecord = {
      id: existing?.id ?? `cot-${Date.now()}`,
      numero,
      fecha: existing?.fecha ?? nowIso,
      validezDias: payload.validezDias,
      clienteId: client.id,
      clienteNombre: client.nombre,
      clienteNit: client.nitCi,
      obraReferencia: payload.obraReferencia,
      vendedor: activeUser.nombre,
      items: payload.items,
      descuentoBs,
      subtotalBs: Number(subtotalBs.toFixed(2)),
      totalBs,
      estado: existing?.estado ?? 'Pendiente',
      notas: payload.notas,
    };

    setState((prev) => ({
      ...prev,
      quotes: existing
        ? prev.quotes.map((q) => (q.id === quote.id ? quote : q))
        : [quote, ...prev.quotes],
      audit: [
        {
          id: `aud-${Date.now()}`,
          fecha: nowIso,
          usuario: activeUser.nombre,
          rol: activeUser.cargo,
          modulo: 'Cotizaciones PDF',
          accion: existing ? 'Cotización Editada' : 'Cotización Creada',
          detalle: `${quote.numero} para ${client.nombre} por Bs ${totalBs.toFixed(2)}.`,
        },
        ...prev.audit,
      ],
    }));

    notify(`Cotización ${numero} guardada.`);
    return quote;
  };

  const convertQuoteToSale = (quoteId: string, metodoPago: PaymentMethod): SaleRecord | null => {
    const quote = state.quotes.find((q) => q.id === quoteId);
    if (!quote) return null;
    const sale = registerSale({
      clienteId: quote.clienteId,
      metodoPago,
      almacenId: 'almacen-central',
      items: quote.items,
      descuentoBs: quote.descuentoBs,
      observaciones: `Convertida desde ${quote.numero} · ${quote.obraReferencia}`,
    });
    if (sale) {
      setState((prev) => ({
        ...prev,
        quotes: prev.quotes.map((q) => (q.id === quoteId ? { ...q, estado: 'Convertida' } : q)),
      }));
    }
    return sale;
  };

  const deleteQuote = (quoteId: string) => {
    setState((prev) => ({
      ...prev,
      quotes: prev.quotes.filter((q) => q.id !== quoteId),
    }));
    notify('Cotización eliminada.', 'info');
  };

  const registerKardexAdjustment = (payload: {
    productId: string;
    tipo: 'Traspaso Salida' | 'Ajuste Inventario' | 'Corte de Barra';
    cantidadDelta: number;
    almacenDestino?: string;
    motivo: string;
  }) => {
    const nowIso = new Date().toISOString();
    setState((prev) => {
      const prod = prev.products.find((p) => p.id === payload.productId);
      if (!prod) return prev;
      const stockAnterior = prod.stockUnidades;
      const stockNuevo = Math.max(0, Number((stockAnterior + payload.cantidadDelta).toFixed(2)));
      const movement: KardexMovement = {
        id: `kar-${Date.now()}`,
        fecha: nowIso,
        productId: prod.id,
        sku: prod.sku,
        productoNombre: prod.nombre,
        tipo: payload.tipo,
        almacenOrigen: getWarehouseName(prod.almacenId),
        almacenDestino: payload.almacenDestino,
        cantidadDelta: payload.cantidadDelta,
        stockAnterior,
        stockNuevo,
        referencia: `MOV-${String(prev.kardex.length + 1).padStart(4, '0')}`,
        usuario: activeUser.nombre,
        motivo: payload.motivo,
      };
      return {
        ...prev,
        products: prev.products.map((p) =>
          p.id === prod.id ? { ...p, stockUnidades: stockNuevo, updatedAt: nowIso } : p
        ),
        kardex: [movement, ...prev.kardex],
        audit: [
          {
            id: `aud-${Date.now()}`,
            fecha: nowIso,
            usuario: activeUser.nombre,
            rol: activeUser.cargo,
            modulo: 'Kardex y Traspasos',
            accion: payload.tipo,
            detalle: `${prod.sku}: ${payload.cantidadDelta >= 0 ? '+' : ''}${payload.cantidadDelta} (${payload.motivo})`,
          },
          ...prev.audit,
        ],
      };
    });
    notify('Movimiento registrado en Kardex.');
  };

  const registerPurchase = (payload: {
    numeroGuia: string;
    proveedor: string;
    almacenDestino: WarehouseId;
    items: PurchaseItem[];
  }) => {
    const nowIso = new Date().toISOString();
    const totalBs = payload.items.reduce((acc, i) => acc + i.subtotalBs, 0);
    const purchase: PurchaseRecord = {
      id: `pur-${Date.now()}`,
      numeroGuia: payload.numeroGuia,
      fecha: nowIso,
      proveedor: payload.proveedor,
      almacenDestino: payload.almacenDestino,
      items: payload.items,
      totalBs: Number(totalBs.toFixed(2)),
      estado: 'Recibida',
      registradoPor: activeUser.nombre,
    };

    setState((prev) => {
      const newKardex: KardexMovement[] = [];
      const updatedProducts = prev.products.map((prod) => {
        const line = payload.items.find((i) => i.productId === prod.id);
        if (!line) return prod;
        const stockAnterior = prod.stockUnidades;
        const stockNuevo = Number((stockAnterior + line.cantidad).toFixed(2));
        newKardex.push({
          id: `kar-pur-${Date.now()}-${prod.id}`,
          fecha: nowIso,
          productId: prod.id,
          sku: prod.sku,
          productoNombre: prod.nombre,
          tipo: 'Entrada Compra',
          almacenOrigen: payload.proveedor,
          almacenDestino: getWarehouseName(payload.almacenDestino),
          cantidadDelta: line.cantidad,
          stockAnterior,
          stockNuevo,
          referencia: payload.numeroGuia,
          usuario: activeUser.nombre,
          motivo: `Ingreso de fábrica/proveedor ${payload.numeroGuia}`,
        });
        return {
          ...prod,
          stockUnidades: stockNuevo,
          precioCompraBs: line.costoUnitarioBs,
          updatedAt: nowIso,
        };
      });

      return {
        ...prev,
        products: updatedProducts,
        purchases: [purchase, ...prev.purchases],
        kardex: [...newKardex, ...prev.kardex],
        finances: [
          {
            id: `fin-pur-${Date.now()}`,
            fecha: nowIso,
            tipo: 'Egreso',
            categoria: 'Compra Fábrica TIGRE',
            descripcion: `Ingreso mercadería ${payload.numeroGuia} (${payload.proveedor})`,
            metodo: 'Transferencia Bancaria',
            montoBs: purchase.totalBs,
            referencia: payload.numeroGuia,
          },
          ...prev.finances,
        ],
        audit: [
          {
            id: `aud-pur-${Date.now()}`,
            fecha: nowIso,
            usuario: activeUser.nombre,
            rol: activeUser.cargo,
            modulo: 'Compras',
            accion: 'Compra Registrada',
            detalle: `Guía ${payload.numeroGuia} por Bs ${purchase.totalBs.toFixed(2)}.`,
          },
          ...prev.audit,
        ],
      };
    });

    notify(`Compra ${payload.numeroGuia} ingresada al almacén.`);
  };

  const saveClient = (
    payload: Omit<ClientObra, 'id' | 'createdAt' | 'totalCompradoBs'> & { id?: string }
  ) => {
    const nowIso = new Date().toISOString();
    setState((prev) => {
      const existing = payload.id ? prev.clients.find((c) => c.id === payload.id) : undefined;
      const client: ClientObra = {
        ...payload,
        id: existing?.id ?? `cli-${Date.now()}`,
        createdAt: existing?.createdAt ?? nowIso,
        totalCompradoBs: existing?.totalCompradoBs ?? 0,
      };
      return {
        ...prev,
        clients: existing
          ? prev.clients.map((c) => (c.id === client.id ? client : c))
          : [client, ...prev.clients],
      };
    });
    notify(payload.id ? 'Cliente actualizado.' : 'Nuevo cliente / obra registrado.');
  };

  const registerClientPayment = (clientId: string, montoBs: number) => {
    if (montoBs <= 0) return;
    const nowIso = new Date().toISOString();
    setState((prev) => {
      const client = prev.clients.find((c) => c.id === clientId);
      if (!client) return prev;
      const abono = Math.min(client.saldoPendienteBs, montoBs);
      return {
        ...prev,
        clients: prev.clients.map((c) =>
          c.id === clientId
            ? { ...c, saldoPendienteBs: Math.max(0, Number((c.saldoPendienteBs - abono).toFixed(2))) }
            : c
        ),
        finances: [
          {
            id: `fin-cob-${Date.now()}`,
            fecha: nowIso,
            tipo: 'Ingreso',
            categoria: 'Cobro Crédito',
            descripcion: `Abono cuenta por cobrar — ${client.nombre}`,
            metodo: 'Efectivo / Transferencia',
            montoBs: abono,
            referencia: `COB-${Date.now().toString().slice(-4)}`,
          },
          ...prev.finances,
        ],
      };
    });
    notify(`Abono de Bs ${montoBs.toFixed(2)} registrado.`);
  };

  const addFinanceMovement = (mov: Omit<FinanceMovement, 'id' | 'fecha'>) => {
    const nowIso = new Date().toISOString();
    setState((prev) => ({
      ...prev,
      finances: [{ ...mov, id: `fin-${Date.now()}`, fecha: nowIso }, ...prev.finances],
      audit: [
        {
          id: `aud-${Date.now()}`,
          fecha: nowIso,
          usuario: activeUser.nombre,
          rol: activeUser.cargo,
          modulo: 'Finanzas',
          accion: `${mov.tipo} Registrado`,
          detalle: `${mov.categoria}: ${mov.descripcion} (Bs ${mov.montoBs.toFixed(2)})`,
        },
        ...prev.audit,
      ],
    }));
    notify('Movimiento financiero registrado.');
  };

  const saveStaffMember = (
    payload: Omit<StaffMember, 'id' | 'ultimoAcceso'> & { id?: string }
  ) => {
    const nowIso = new Date().toISOString();
    setState((prev) => {
      const existing = payload.id ? prev.staff.find((s) => s.id === payload.id) : undefined;
      const member: StaffMember = {
        ...payload,
        id: existing?.id ?? `stf-${Date.now()}`,
        ultimoAcceso: existing?.ultimoAcceso ?? nowIso,
      };
      return {
        ...prev,
        staff: existing
          ? prev.staff.map((s) => (s.id === member.id ? member : s))
          : [...prev.staff, member],
      };
    });
    notify('Equipo actualizado.');
  };

  const resetDemoData = () => {
    setState((prev) => ({
      ...defaultState,
      darkMode: prev.darkMode,
    }));
    notify('Datos de demostración TIGRE Bolivia restablecidos.', 'info');
  };

  return (
    <InventoryContext.Provider
      value={{
        ...state,
        activeUser,
        toasts,
        dismissToast,
        notify,
        toggleDarkMode,
        setActiveStaffId,
        saveProduct,
        deleteProduct,
        registerSale,
        voidSale,
        saveQuote,
        convertQuoteToSale,
        deleteQuote,
        registerKardexAdjustment,
        registerPurchase,
        saveClient,
        registerClientPayment,
        addFinanceMovement,
        saveStaffMember,
        resetDemoData,
        catalogLineFilter,
        setCatalogLineFilter,
        catalogLowStockOnly,
        setCatalogLowStockOnly,
      }}
    >
      {children}
    </InventoryContext.Provider>
  );
};

export function useInventory() {
  const ctx = useContext(InventoryContext);
  if (!ctx) throw new Error('useInventory debe usarse dentro de InventoryProvider');
  return ctx;
}
