import React, { useMemo, useState } from 'react';
import {
  Calculator,
  CheckCircle2,
  Download,
  Minus,
  Plus,
  Ruler,
  Search,
  Trash2,
} from 'lucide-react';
import { WAREHOUSES } from '../../data/seedData';
import { useInventory } from '../../store/useInventoryStore';
import {
  CartItem,
  PaymentMethod,
  SaleRecord,
  SaleUnitMode,
  TigreLinea,
  TigreProduct,
  WarehouseId,
} from '../../types/inventory';
import { calculatePipeRun, formatBs, formatNumber } from '../../utils/format';
import { downloadSaleReceiptPdf } from '../../utils/pdfGenerator';

const PAYMENT_METHODS: PaymentMethod[] = [
  'Efectivo Bs',
  'QR Simple',
  'Transferencia',
  'Crédito Obra',
];

export const PosView: React.FC = () => {
  const { products, clients, registerSale, notify } = useInventory();
  const [search, setSearch] = useState('');
  const [lineFilter, setLineFilter] = useState<TigreLinea | 'Todas'>('Todas');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [clienteId, setClienteId] = useState<string>(clients[0]?.id ?? 'consumidor-final');
  const [almacenId, setAlmacenId] = useState<WarehouseId>('almacen-central');
  const [metodoPago, setMetodoPago] = useState<PaymentMethod>('Efectivo Bs');
  const [descuentoBs, setDescuentoBs] = useState<number>(0);
  const [observaciones, setObservaciones] = useState('');
  const [lastSale, setLastSale] = useState<SaleRecord | null>(null);

  // Pipe Calculator Modal State
  const [calcOpen, setCalcOpen] = useState(false);
  const [calcProductId, setCalcProductId] = useState<string>(
    products.find((p) => p.tipo === 'tubo')?.id ?? ''
  );
  const [calcMetros, setCalcMetros] = useState<number>(24);
  const [calcCurvas, setCalcCurvas] = useState<number>(4);

  const lines = useMemo(() => {
    const set = new Set(products.map((p) => p.linea));
    return ['Todas', ...Array.from(set)] as (TigreLinea | 'Todas')[];
  }, [products]);

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      if (!p.activo) return false;
      if (lineFilter !== 'Todas' && p.linea !== lineFilter) return false;
      if (!q) return true;
      return (
        p.nombre.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.diametroNominal.toLowerCase().includes(q) ||
        p.presionClase.toLowerCase().includes(q)
      );
    });
  }, [products, search, lineFilter]);

  const addToCart = (product: TigreProduct, mode: SaleUnitMode, qty = 1) => {
    if (product.stockUnidades <= 0) {
      notify(`Sin stock disponible para ${product.sku}.`, 'error');
      return;
    }
    const unitPrice =
      mode === 'metro' && product.precioMetroBs ? product.precioMetroBs : product.precioVentaBs;

    setCart((prev) => {
      const idx = prev.findIndex((c) => c.productId === product.id && c.unitMode === mode);
      if (idx >= 0) {
        const updated = [...prev];
        const nextQty = Number((updated[idx].cantidad + qty).toFixed(2));
        updated[idx] = {
          ...updated[idx],
          cantidad: nextQty,
          subtotalBs: Number((nextQty * unitPrice).toFixed(2)),
        };
        return updated;
      }
      return [
        ...prev,
        {
          productId: product.id,
          sku: product.sku,
          nombre: product.nombre,
          diametroNominal: product.diametroNominal,
          presionClase: product.presionClase,
          tipo: product.tipo,
          unitMode: mode,
          longitudBarraM: product.longitudBarraM,
          cantidad: qty,
          precioUnitarioBs: unitPrice,
          subtotalBs: Number((qty * unitPrice).toFixed(2)),
        },
      ];
    });
  };

  const updateCartQty = (productId: string, unitMode: SaleUnitMode, nextQty: number) => {
    if (nextQty <= 0) {
      setCart((prev) => prev.filter((c) => !(c.productId === productId && c.unitMode === unitMode)));
      return;
    }
    setCart((prev) =>
      prev.map((c) =>
        c.productId === productId && c.unitMode === unitMode
          ? {
              ...c,
              cantidad: nextQty,
              subtotalBs: Number((nextQty * c.precioUnitarioBs).toFixed(2)),
            }
          : c
      )
    );
  };

  const subtotalBs = useMemo(
    () => cart.reduce((acc, item) => acc + item.subtotalBs, 0),
    [cart]
  );
  const totalBs = Math.max(0, Number((subtotalBs - Math.max(0, descuentoBs)).toFixed(2)));

  const handleCheckout = () => {
    const sale = registerSale({
      clienteId,
      metodoPago,
      almacenId,
      items: cart,
      descuentoBs,
      observaciones,
    });
    if (sale) {
      setLastSale(sale);
      setCart([]);
      setDescuentoBs(0);
      setObservaciones('');
    }
  };

  const pipeProducts = useMemo(() => products.filter((p) => p.tipo === 'tubo'), [products]);
  const selectedCalcPipe =
    pipeProducts.find((p) => p.id === calcProductId) ?? pipeProducts[0] ?? null;

  const calcResult = useMemo(() => {
    if (!selectedCalcPipe) return null;
    return calculatePipeRun(calcMetros, selectedCalcPipe.longitudBarraM ?? 6, calcCurvas);
  }, [selectedCalcPipe, calcMetros, calcCurvas]);

  const handleApplyPipeCalc = () => {
    if (!selectedCalcPipe || !calcResult || calcResult.barrasEnteras <= 0) return;
    addToCart(selectedCalcPipe, 'barra', calcResult.barrasEnteras);

    // Suggest matching adhesive if available
    const glue = products.find((p) => p.sku === 'TIG-ADH-175');
    if (glue && selectedCalcPipe.linea !== 'Termofusión PPR' && selectedCalcPipe.linea !== 'Eléctrico Conduit') {
      addToCart(glue, 'pieza', 1);
    }
    setCalcOpen(false);
    notify(
      `Se agregaron ${calcResult.barrasEnteras} barras de ${selectedCalcPipe.diametroNominal} al carrito.`
    );
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            POS Mostrador — Tubos y Cañerías
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Venta directa en Bolivianos (Bs) por barra completa (6m / 4m), metro lineal o accesorio.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setCalcOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold bg-blue-700 hover:bg-blue-800 text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer self-start sm:self-auto"
        >
          <Ruler className="w-4 h-4" />
          <span>Calculadora de Obra y Cañerías</span>
        </button>
      </div>

      {/* Main 2-column POS Workspace */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        {/* Left: Product Picker */}
        <div className="xl:col-span-7 space-y-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-3">
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Buscar tubo por diámetro (1/2, 3/4, 110mm), SKU o nombre..."
                  className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-orange-500"
                />
              </div>
              <select
                value={lineFilter}
                onChange={(e) => setLineFilter(e.target.value as TigreLinea | 'Todas')}
                className="px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-orange-500"
              >
                {lines.map((l) => (
                  <option key={l} value={l}>
                    {l === 'Todas' ? 'Todas las líneas TIGRE' : l}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[620px] overflow-y-auto pr-1">
              {filteredProducts.map((prod) => {
                const isLow = prod.stockUnidades <= prod.stockMinimo;
                return (
                  <div
                    key={prod.id}
                    className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-950/30 flex flex-col justify-between gap-3"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                        <span className="font-mono font-semibold text-blue-700 dark:text-blue-400">
                          {prod.sku}
                        </span>
                        <span
                          className={`font-mono tabular-nums font-semibold ${
                            isLow ? 'text-rose-600 dark:text-rose-400' : 'text-slate-500 dark:text-slate-400'
                          }`}
                        >
                          Stock: {formatNumber(prod.stockUnidades, prod.stockUnidades % 1 === 0 ? 0 : 1)}
                        </span>
                      </div>
                      <h3 className="mt-1 text-sm font-semibold text-slate-900 dark:text-white leading-snug">
                        {prod.nombre}
                      </h3>
                      <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                        {prod.diametroNominal} · {prod.presionClase} · {prod.colorTubo}
                      </div>
                    </div>

                    <div className="pt-2 border-t border-slate-200/70 dark:border-slate-800 flex items-center justify-between gap-2">
                      <div>
                        <div className="text-sm font-bold text-slate-900 dark:text-white font-mono tabular-nums">
                          {formatBs(prod.precioVentaBs)}
                        </div>
                        <div className="text-[11px] text-slate-400">
                          por {prod.unidadBase}
                          {prod.precioMetroBs ? ` · ${formatBs(prod.precioMetroBs)}/m` : ''}
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        {prod.tipo === 'tubo' ? (
                          <>
                            <button
                              type="button"
                              onClick={() => addToCart(prod, 'barra', 1)}
                              className="px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-orange-600 hover:bg-orange-700 text-white transition-colors cursor-pointer"
                            >
                              + Barra
                            </button>
                            {prod.precioMetroBs && (
                              <button
                                type="button"
                                onClick={() => addToCart(prod, 'metro', 1)}
                                className="px-2.5 py-1.5 rounded-lg text-xs font-semibold border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                              >
                                + Metro
                              </button>
                            )}
                          </>
                        ) : (
                          <button
                            type="button"
                            onClick={() => addToCart(prod, 'pieza', 1)}
                            className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-orange-600 hover:bg-orange-700 text-white transition-colors cursor-pointer"
                          >
                            + Agregar
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}

              {filteredProducts.length === 0 && (
                <div className="col-span-full py-12 text-center text-sm text-slate-500">
                  No se encontraron tuberías o accesorios con ese filtro.
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right: Ticket & Checkout */}
        <div className="xl:col-span-5 space-y-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Calculator className="w-4 h-4 text-orange-600" />
                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                  Detalle de Venta (Bs)
                </h2>
              </div>
              {cart.length > 0 && (
                <button
                  type="button"
                  onClick={() => setCart([])}
                  className="text-xs font-medium text-rose-600 hover:underline cursor-pointer"
                >
                  Vaciar carrito
                </button>
              )}
            </div>

            {/* Client & Warehouse */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
                  Cliente / Constructora
                </label>
                <select
                  value={clienteId}
                  onChange={(e) => setClienteId(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                >
                  <option value="consumidor-final">Cliente Mostrador / Particular</option>
                  {clients.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.nombre}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
                  Almacén de despacho
                </label>
                <select
                  value={almacenId}
                  onChange={(e) => setAlmacenId(e.target.value as WarehouseId)}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                >
                  {WAREHOUSES.map((w) => (
                    <option key={w.id} value={w.id}>
                      {w.nombre}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Cart Items */}
            <div className="space-y-2.5 max-h-[280px] overflow-y-auto">
              {cart.map((item) => (
                <div
                  key={`${item.productId}-${item.unitMode}`}
                  className="p-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                      {item.nombre}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                      {formatBs(item.precioUnitarioBs)} /{' '}
                      {item.unitMode === 'barra'
                        ? `barra ${item.longitudBarraM}m`
                        : item.unitMode === 'metro'
                        ? 'metro lineal'
                        : 'pieza'}
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => updateCartQty(item.productId, item.unitMode, item.cantidad - 1)}
                      className="p-1 rounded border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800 cursor-pointer"
                    >
                      <Minus className="w-3 h-3" />
                    </button>
                    <input
                      type="number"
                      min={0.5}
                      step={item.unitMode === 'metro' ? 0.5 : 1}
                      value={item.cantidad}
                      onChange={(e) =>
                        updateCartQty(item.productId, item.unitMode, Number(e.target.value) || 0)
                      }
                      className="w-14 text-center py-1 text-xs font-mono font-semibold rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white tabular-nums"
                    />
                    <button
                      type="button"
                      onClick={() => updateCartQty(item.productId, item.unitMode, item.cantidad + 1)}
                      className="p-1 rounded border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800 cursor-pointer"
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                  </div>

                  <div className="text-right shrink-0 w-24">
                    <div className="text-xs font-bold font-mono tabular-nums text-slate-900 dark:text-white">
                      {formatBs(item.subtotalBs)}
                    </div>
                    <button
                      type="button"
                      onClick={() => updateCartQty(item.productId, item.unitMode, 0)}
                      className="text-[11px] text-rose-500 hover:text-rose-600 inline-flex items-center gap-0.5 cursor-pointer"
                    >
                      <Trash2 className="w-3 h-3" /> Quitar
                    </button>
                  </div>
                </div>
              ))}

              {cart.length === 0 && (
                <div className="py-8 text-center text-xs text-slate-400 border border-dashed border-slate-200 dark:border-slate-800 rounded-lg">
                  Selecciona tuberías, conexiones o usa la Calculadora de Obra para armar el pedido.
                </div>
              )}
            </div>

            {/* Payment & Totals */}
            <div className="space-y-3 pt-3 border-t border-slate-100 dark:border-slate-800">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
                    Método de Pago
                  </label>
                  <select
                    value={metodoPago}
                    onChange={(e) => setMetodoPago(e.target.value as PaymentMethod)}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                  >
                    {PAYMENT_METHODS.map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
                    Descuento (Bs)
                  </label>
                  <input
                    type="number"
                    min={0}
                    step={1}
                    value={descuentoBs}
                    onChange={(e) => setDescuentoBs(Math.max(0, Number(e.target.value) || 0))}
                    className="w-full px-3 py-2 text-xs font-mono rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white tabular-nums"
                  />
                </div>
              </div>

              <input
                type="text"
                value={observaciones}
                onChange={(e) => setObservaciones(e.target.value)}
                placeholder="Observaciones de entrega o placa de camión (opcional)..."
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
              />

              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 space-y-1.5">
                <div className="flex justify-between text-xs text-slate-500 dark:text-slate-400">
                  <span>Subtotal</span>
                  <span className="font-mono tabular-nums">{formatBs(subtotalBs)}</span>
                </div>
                <div className="flex justify-between text-xs text-slate-500 dark:text-slate-400">
                  <span>Descuento</span>
                  <span className="font-mono tabular-nums">- {formatBs(descuentoBs)}</span>
                </div>
                <div className="flex justify-between text-base font-bold text-slate-900 dark:text-white pt-1.5 border-t border-slate-200 dark:border-slate-800">
                  <span>Total a Cobrar</span>
                  <span className="font-mono tabular-nums text-emerald-600 dark:text-emerald-400">
                    {formatBs(totalBs)}
                  </span>
                </div>
              </div>

              <button
                type="button"
                disabled={cart.length === 0}
                onClick={handleCheckout}
                className="w-full py-2.5 px-4 rounded-lg text-sm font-semibold bg-orange-600 hover:bg-orange-700 disabled:opacity-40 disabled:cursor-not-allowed text-white transition-colors cursor-pointer"
              >
                Registrar Venta y Descontar Stock
              </button>
            </div>
          </div>

          {lastSale && (
            <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <div className="min-w-0">
                  <div className="text-xs font-bold text-emerald-900 dark:text-emerald-200 truncate">
                    Venta {lastSale.numero} completada
                  </div>
                  <div className="text-[11px] text-emerald-700 dark:text-emerald-400 font-mono tabular-nums">
                    Total: {formatBs(lastSale.totalBs)}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => downloadSaleReceiptPdf(lastSale)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white shrink-0 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                PDF
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Pipe Run Calculator Modal */}
      {calcOpen && selectedCalcPipe && calcResult && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                  Calculadora de Tubería para Obra
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Calcula barras exactas, sobrante, cuplas de unión y adhesivo PVC TIGRE.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setCalcOpen(false)}
                className="text-xs font-semibold text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
              >
                Cerrar
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  Tubo TIGRE a instalar
                </label>
                <select
                  value={selectedCalcPipe.id}
                  onChange={(e) => setCalcProductId(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                >
                  {pipeProducts.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.nombre} ({p.diametroNominal}) — {formatBs(p.precioVentaBs)}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    Longitud de tramo (metros)
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={calcMetros}
                    onChange={(e) => setCalcMetros(Math.max(1, Number(e.target.value) || 1))}
                    className="w-full px-3 py-2 text-sm font-mono rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    Cambios de dirección / uniones extra
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={calcCurvas}
                    onChange={(e) => setCalcCurvas(Math.max(0, Number(e.target.value) || 0))}
                    className="w-full px-3 py-2 text-sm font-mono rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 grid grid-cols-2 gap-3 text-xs">
              <div>
                <div className="text-slate-500">Barras requeridas ({selectedCalcPipe.longitudBarraM}m)</div>
                <div className="text-lg font-bold font-mono text-orange-600 dark:text-orange-400">
                  {calcResult.barrasEnteras} barras
                </div>
              </div>
              <div>
                <div className="text-slate-500">Inversión estimada</div>
                <div className="text-lg font-bold font-mono text-emerald-600 dark:text-emerald-400">
                  {formatBs(calcResult.barrasEnteras * selectedCalcPipe.precioVentaBs)}
                </div>
              </div>
              <div>
                <div className="text-slate-500">Metros cubiertos / Sobrante</div>
                <div className="font-mono font-semibold text-slate-800 dark:text-slate-200">
                  {calcResult.metrosTotalesComprados} m ({calcResult.sobranteMetros} m sobrante)
                </div>
              </div>
              <div>
                <div className="text-slate-500">Accesorios sugeridos</div>
                <div className="font-semibold text-slate-800 dark:text-slate-200">
                  {calcResult.cuplasSugeridas} uniones · Adhesivo {calcResult.pegamentoSugeridoGr}g
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setCalcOpen(false)}
                className="px-4 py-2 rounded-lg text-xs font-semibold border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleApplyPipeCalc}
                className="px-4 py-2 rounded-lg text-xs font-semibold bg-orange-600 hover:bg-orange-700 text-white cursor-pointer"
              >
                Agregar barras al POS
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
