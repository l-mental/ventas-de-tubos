import React, { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { WAREHOUSES } from '../../data/seedData';
import { useInventory } from '../../store/useInventoryStore';
import { PurchaseItem, WarehouseId } from '../../types/inventory';
import { formatBs, formatDateTime } from '../../utils/format';

export const PurchasesView: React.FC = () => {
  const { purchases, products, registerPurchase } = useInventory();
  const [modalOpen, setModalOpen] = useState(false);

  const [numeroGuia, setNumeroGuia] = useState(`GUIA-TIG-${Math.floor(1000 + Math.random() * 9000)}`);
  const [proveedor, setProveedor] = useState('Industrias TIGRE Plasmar Bolivia S.A.');
  const [almacenDestino, setAlmacenDestino] = useState<WarehouseId>('almacen-central');
  const [items, setItems] = useState<PurchaseItem[]>([]);

  const [selProdId, setSelProdId] = useState(products[0]?.id ?? '');
  const [qty, setQty] = useState(50);
  const [costBs, setCostBs] = useState(products[0]?.precioCompraBs ?? 20);

  const handleAddLine = () => {
    const prod = products.find((p) => p.id === selProdId);
    if (!prod || qty <= 0) return;
    setItems((prev) => [
      ...prev,
      {
        productId: prod.id,
        sku: prod.sku,
        nombre: prod.nombre,
        cantidad: qty,
        costoUnitarioBs: costBs,
        subtotalBs: Number((qty * costBs).toFixed(2)),
      },
    ]);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!numeroGuia.trim() || items.length === 0) return;
    registerPurchase({
      numeroGuia,
      proveedor,
      almacenDestino,
      items,
    });
    setModalOpen(false);
    setItems([]);
    setNumeroGuia(`GUIA-TIG-${Math.floor(1000 + Math.random() * 9000)}`);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Compras y Reposición TIGRE (Bs)
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Registro de guías de remisión de planta TIGRE con actualización automática de stock y costos.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold bg-orange-600 hover:bg-orange-700 text-white cursor-pointer whitespace-nowrap self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          Registrar ingreso / compra
        </button>
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                <th className="py-3 px-4">N° Guía / Factura</th>
                <th className="py-3 px-4">Fecha</th>
                <th className="py-3 px-4">Proveedor</th>
                <th className="py-3 px-4">Almacén Destino</th>
                <th className="py-3 px-4">Detalle</th>
                <th className="py-3 px-4 text-right">Total (Bs)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
              {purchases.map((pur) => (
                <tr key={pur.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                  <td className="py-3 px-4 font-mono font-bold text-slate-900 dark:text-white whitespace-nowrap">
                    {pur.numeroGuia}
                  </td>
                  <td className="py-3 px-4 text-slate-500 dark:text-slate-400 whitespace-nowrap tabular-nums">
                    {formatDateTime(pur.fecha)}
                  </td>
                  <td className="py-3 px-4 font-medium text-slate-900 dark:text-white">
                    {pur.proveedor}
                  </td>
                  <td className="py-3 px-4 text-slate-600 dark:text-slate-300">
                    {WAREHOUSES.find((w) => w.id === pur.almacenDestino)?.nombre}
                  </td>
                  <td className="py-3 px-4 text-slate-600 dark:text-slate-300">
                    {pur.items.map((i) => `${i.cantidad}× ${i.sku}`).join(', ')}
                  </td>
                  <td className="py-3 px-4 text-right font-mono font-bold tabular-nums text-slate-900 dark:text-white whitespace-nowrap">
                    {formatBs(pur.totalBs)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleSubmit}
            className="w-full max-w-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4 text-xs max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Registrar Compra / Ingreso a Almacén
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
              >
                Cerrar
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  N° Guía / Factura *
                </label>
                <input
                  required
                  value={numeroGuia}
                  onChange={(e) => setNumeroGuia(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white font-mono"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  Proveedor
                </label>
                <input
                  value={proveedor}
                  onChange={(e) => setProveedor(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  Almacén destino
                </label>
                <select
                  value={almacenDestino}
                  onChange={(e) => setAlmacenDestino(e.target.value as WarehouseId)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                >
                  {WAREHOUSES.map((w) => (
                    <option key={w.id} value={w.id}>
                      {w.nombre}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-12 gap-2">
              <select
                value={selProdId}
                onChange={(e) => {
                  const id = e.target.value;
                  setSelProdId(id);
                  const found = products.find((p) => p.id === id);
                  if (found) setCostBs(found.precioCompraBs);
                }}
                className="sm:col-span-6 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
              >
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.sku} · {p.nombre}
                  </option>
                ))}
              </select>
              <input
                type="number"
                min={1}
                value={qty}
                onChange={(e) => setQty(Math.max(1, Number(e.target.value) || 1))}
                placeholder="Cant."
                className="sm:col-span-2 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white font-mono"
              />
              <input
                type="number"
                min={0}
                step={0.1}
                value={costBs}
                onChange={(e) => setCostBs(Number(e.target.value) || 0)}
                placeholder="Costo Bs"
                className="sm:col-span-2 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white font-mono"
              />
              <button
                type="button"
                onClick={handleAddLine}
                className="sm:col-span-2 px-3 py-2 rounded-lg bg-slate-900 dark:bg-blue-700 text-white font-semibold cursor-pointer"
              >
                + Línea
              </button>
            </div>

            {items.length > 0 && (
              <div className="border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
                <table className="w-full text-left">
                  <thead className="bg-slate-50 dark:bg-slate-950/60 border-b border-slate-200 dark:border-slate-800">
                    <tr>
                      <th className="py-2 px-3">Producto</th>
                      <th className="py-2 px-3 text-right">Cant.</th>
                      <th className="py-2 px-3 text-right">Costo Bs</th>
                      <th className="py-2 px-3 text-right">Subtotal</th>
                      <th className="py-2 px-3" />
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {items.map((it, idx) => (
                      <tr key={`${it.sku}-${idx}`}>
                        <td className="py-2 px-3">{it.nombre}</td>
                        <td className="py-2 px-3 text-right font-mono">{it.cantidad}</td>
                        <td className="py-2 px-3 text-right font-mono">{formatBs(it.costoUnitarioBs)}</td>
                        <td className="py-2 px-3 text-right font-mono font-bold">{formatBs(it.subtotalBs)}</td>
                        <td className="py-2 px-3 text-right">
                          <button
                            type="button"
                            onClick={() => setItems((prev) => prev.filter((_, i) => i !== idx))}
                            className="text-rose-500 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            <div className="flex justify-between items-center pt-2 border-t border-slate-100 dark:border-slate-800">
              <div className="font-bold text-sm font-mono">
                Total Ingreso: {formatBs(items.reduce((a, b) => a + b.subtotalBs, 0))}
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-lg font-semibold border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={items.length === 0}
                  className="px-4 py-2 rounded-lg font-semibold bg-orange-600 hover:bg-orange-700 disabled:opacity-40 text-white cursor-pointer"
                >
                  Confirmar ingreso
                </button>
              </div>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
