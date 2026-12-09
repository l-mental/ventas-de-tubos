import React, { useMemo, useState } from 'react';
import { ArrowLeftRight, Plus, Search } from 'lucide-react';
import { WAREHOUSES } from '../../data/seedData';
import { useInventory } from '../../store/useInventoryStore';
import { KardexType } from '../../types/inventory';
import { formatDateTime, formatNumber } from '../../utils/format';

export const KardexView: React.FC = () => {
  const { kardex, products, registerKardexAdjustment } = useInventory();
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<KardexType | 'Todos'>('Todos');
  const [modalOpen, setModalOpen] = useState(false);

  const [productId, setProductId] = useState(products[0]?.id ?? '');
  const [tipo, setTipo] = useState<'Traspaso Salida' | 'Ajuste Inventario' | 'Corte de Barra'>(
    'Traspaso Salida'
  );
  const [cantidadDelta, setCantidadDelta] = useState<number>(-5);
  const [almacenDestino, setAlmacenDestino] = useState(WAREHOUSES[1].nombre);
  const [motivo, setMotivo] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return kardex.filter((k) => {
      if (typeFilter !== 'Todos' && k.tipo !== typeFilter) return false;
      if (!q) return true;
      return (
        k.sku.toLowerCase().includes(q) ||
        k.productoNombre.toLowerCase().includes(q) ||
        k.referencia.toLowerCase().includes(q) ||
        k.motivo.toLowerCase().includes(q)
      );
    });
  }, [kardex, search, typeFilter]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!productId || cantidadDelta === 0 || !motivo.trim()) return;
    registerKardexAdjustment({
      productId,
      tipo,
      cantidadDelta,
      almacenDestino: tipo === 'Traspaso Salida' ? almacenDestino : undefined,
      motivo,
    });
    setModalOpen(false);
    setMotivo('');
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Kardex y Traspasos
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Trazabilidad por SKU de entradas, salidas de obra, cortes de barra y traspasos entre patios.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold bg-orange-600 hover:bg-orange-700 text-white cursor-pointer whitespace-nowrap self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          Registrar movimiento / traspaso
        </button>
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por SKU, guía, venta o motivo..."
            className="w-full pl-9 pr-3 py-2 text-xs sm:text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
          />
        </div>
        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value as KardexType | 'Todos')}
          className="px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
        >
          <option value="Todos">Todos los movimientos</option>
          <option value="Entrada Compra">Entrada Compra</option>
          <option value="Salida Venta">Salida Venta</option>
          <option value="Traspaso Salida">Traspaso Salida</option>
          <option value="Corte de Barra">Corte de Barra</option>
          <option value="Ajuste Inventario">Ajuste Inventario</option>
          <option value="Anulación Venta">Anulación Venta</option>
        </select>
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                <th className="py-3 px-4">Fecha</th>
                <th className="py-3 px-4">Tipo / Referencia</th>
                <th className="py-3 px-4">Producto TIGRE</th>
                <th className="py-3 px-4">Origen / Destino</th>
                <th className="py-3 px-4 text-right">Variación</th>
                <th className="py-3 px-4 text-right">Saldo Final</th>
                <th className="py-3 px-4">Responsable</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
              {filtered.map((k) => (
                <tr key={k.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                  <td className="py-3 px-4 text-slate-500 dark:text-slate-400 whitespace-nowrap tabular-nums">
                    {formatDateTime(k.fecha)}
                  </td>
                  <td className="py-3 px-4 whitespace-nowrap">
                    <div className="font-semibold text-slate-900 dark:text-white">{k.tipo}</div>
                    <div className="text-[11px] font-mono text-slate-400">{k.referencia}</div>
                  </td>
                  <td className="py-3 px-4">
                    <div className="font-semibold text-slate-900 dark:text-white">
                      {k.productoNombre}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                      {k.sku} · {k.motivo}
                    </div>
                  </td>
                  <td className="py-3 px-4 text-slate-600 dark:text-slate-300">
                    <div>{k.almacenOrigen}</div>
                    {k.almacenDestino && (
                      <div className="text-[11px] text-blue-600 dark:text-blue-400 inline-flex items-center gap-1">
                        <ArrowLeftRight className="w-3 h-3" />
                        {k.almacenDestino}
                      </div>
                    )}
                  </td>
                  <td
                    className={`py-3 px-4 text-right font-mono font-bold tabular-nums whitespace-nowrap ${
                      k.cantidadDelta >= 0
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : 'text-rose-600 dark:text-rose-400'
                    }`}
                  >
                    {k.cantidadDelta >= 0 ? `+${formatNumber(k.cantidadDelta, 2)}` : formatNumber(k.cantidadDelta, 2)}
                  </td>
                  <td className="py-3 px-4 text-right font-mono font-semibold tabular-nums text-slate-900 dark:text-white whitespace-nowrap">
                    {formatNumber(k.stockNuevo, 2)}
                  </td>
                  <td className="py-3 px-4 text-slate-600 dark:text-slate-300 whitespace-nowrap">
                    {k.usuario}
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
            className="w-full max-w-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4 text-xs"
          >
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Registrar Movimiento de Kardex / Traspaso
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
              >
                Cerrar
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  Producto TIGRE
                </label>
                <select
                  value={productId}
                  onChange={(e) => setProductId(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                >
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.sku} · {p.nombre} (Stock: {p.stockUnidades})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    Tipo de operación
                  </label>
                  <select
                    value={tipo}
                    onChange={(e) =>
                      setTipo(e.target.value as 'Traspaso Salida' | 'Ajuste Inventario' | 'Corte de Barra')
                    }
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                  >
                    <option value="Traspaso Salida">Traspaso a Sucursal</option>
                    <option value="Corte de Barra">Corte / Fraccionamiento de Barra</option>
                    <option value="Ajuste Inventario">Ajuste de Conteo Físico</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    Cantidad (+ entrada / - salida)
                  </label>
                  <input
                    type="number"
                    step={0.5}
                    value={cantidadDelta}
                    onChange={(e) => setCantidadDelta(Number(e.target.value) || 0)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white font-mono"
                  />
                </div>
              </div>

              {tipo === 'Traspaso Salida' && (
                <div>
                  <label className="block font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    Almacén Destino
                  </label>
                  <select
                    value={almacenDestino}
                    onChange={(e) => setAlmacenDestino(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                  >
                    {WAREHOUSES.map((w) => (
                      <option key={w.id} value={w.nombre}>
                        {w.nombre}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label className="block font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  Motivo / Observación *
                </label>
                <input
                  required
                  value={motivo}
                  onChange={(e) => setMotivo(e.target.value)}
                  placeholder="Ej: Envío de lote para sucursal El Alto / merma por corte"
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="px-4 py-2 rounded-lg font-semibold border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg font-semibold bg-orange-600 hover:bg-orange-700 text-white cursor-pointer"
              >
                Guardar movimiento
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
