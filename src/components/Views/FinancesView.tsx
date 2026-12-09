import React, { useMemo, useState } from 'react';
import { Plus } from 'lucide-react';
import { useInventory } from '../../store/useInventoryStore';
import { FinanceMovement } from '../../types/inventory';
import { formatBs, formatDateTime } from '../../utils/format';

export const FinancesView: React.FC = () => {
  const { finances, products, clients, addFinanceMovement } = useInventory();
  const [modalOpen, setModalOpen] = useState(false);

  const [tipo, setTipo] = useState<'Ingreso' | 'Egreso'>('Egreso');
  const [categoria, setCategoria] = useState<FinanceMovement['categoria']>('Flete y Transporte');
  const [descripcion, setDescripcion] = useState('');
  const [metodo, setMetodo] = useState('Efectivo Bs');
  const [montoBs, setMontoBs] = useState<number>(0);

  const summary = useMemo(() => {
    const ingresos = finances
      .filter((f) => f.tipo === 'Ingreso')
      .reduce((acc, f) => acc + f.montoBs, 0);
    const egresos = finances
      .filter((f) => f.tipo === 'Egreso')
      .reduce((acc, f) => acc + f.montoBs, 0);
    const porCobrar = clients.reduce((acc, c) => acc + c.saldoPendienteBs, 0);
    const valorInventarioCosto = products.reduce(
      (acc, p) => acc + p.stockUnidades * p.precioCompraBs,
      0
    );
    const valorInventarioVenta = products.reduce(
      (acc, p) => acc + p.stockUnidades * p.precioVentaBs,
      0
    );
    return {
      ingresos,
      egresos,
      neto: ingresos - egresos,
      porCobrar,
      valorInventarioCosto,
      valorInventarioVenta,
    };
  }, [finances, products, clients]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!descripcion.trim() || montoBs <= 0) return;
    addFinanceMovement({
      tipo,
      categoria,
      descripcion,
      metodo,
      montoBs,
      referencia: `FIN-${Date.now().toString().slice(-4)}`,
    });
    setModalOpen(false);
    setDescripcion('');
    setMontoBs(0);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Finanzas y Caja (Bs)
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Flujo de ingresos, compras a fábrica, fletes de tubería y valorización del inventario en Bolivianos.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold bg-orange-600 hover:bg-orange-700 text-white cursor-pointer whitespace-nowrap self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          Registrar gasto / ingreso
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
          <div className="text-xs text-slate-500 dark:text-slate-400">Ingresos acumulados</div>
          <div className="mt-2 text-2xl font-bold text-emerald-600 dark:text-emerald-400 font-mono tabular-nums">
            {formatBs(summary.ingresos)}
          </div>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
          <div className="text-xs text-slate-500 dark:text-slate-400">Egresos y compras</div>
          <div className="mt-2 text-2xl font-bold text-rose-600 dark:text-rose-400 font-mono tabular-nums">
            {formatBs(summary.egresos)}
          </div>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
          <div className="text-xs text-slate-500 dark:text-slate-400">Balance neto caja</div>
          <div className="mt-2 text-2xl font-bold text-slate-900 dark:text-white font-mono tabular-nums">
            {formatBs(summary.neto)}
          </div>
          <div className="mt-1 text-[11px] text-slate-400 tabular-nums">
            Por cobrar: {formatBs(summary.porCobrar)}
          </div>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
          <div className="text-xs text-slate-500 dark:text-slate-400">Capital en inventario (Costo)</div>
          <div className="mt-2 text-2xl font-bold text-blue-700 dark:text-blue-400 font-mono tabular-nums">
            {formatBs(summary.valorInventarioCosto)}
          </div>
          <div className="mt-1 text-[11px] text-slate-400 tabular-nums">
            Potencial venta: {formatBs(summary.valorInventarioVenta)}
          </div>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                <th className="py-3 px-4">Fecha</th>
                <th className="py-3 px-4">Categoría</th>
                <th className="py-3 px-4">Descripción</th>
                <th className="py-3 px-4">Método / Ref</th>
                <th className="py-3 px-4 text-right">Monto (Bs)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
              {finances.map((f) => (
                <tr key={f.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                  <td className="py-3 px-4 text-slate-500 dark:text-slate-400 whitespace-nowrap tabular-nums">
                    {formatDateTime(f.fecha)}
                  </td>
                  <td className="py-3 px-4 font-semibold text-slate-900 dark:text-white whitespace-nowrap">
                    {f.categoria}
                  </td>
                  <td className="py-3 px-4 text-slate-700 dark:text-slate-200">{f.descripcion}</td>
                  <td className="py-3 px-4 text-slate-500 dark:text-slate-400 whitespace-nowrap">
                    {f.metodo} · <span className="font-mono">{f.referencia}</span>
                  </td>
                  <td
                    className={`py-3 px-4 text-right font-mono font-bold tabular-nums whitespace-nowrap ${
                      f.tipo === 'Ingreso'
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : 'text-rose-600 dark:text-rose-400'
                    }`}
                  >
                    {f.tipo === 'Ingreso' ? '+ ' : '- '}
                    {formatBs(f.montoBs)}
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
            className="w-full max-w-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4 text-xs"
          >
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Registrar Movimiento Financiero
            </h2>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  Tipo
                </label>
                <select
                  value={tipo}
                  onChange={(e) => setTipo(e.target.value as 'Ingreso' | 'Egreso')}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                >
                  <option value="Egreso">Egreso / Gasto</option>
                  <option value="Ingreso">Ingreso Extra</option>
                </select>
              </div>
              <div>
                <label className="block font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  Monto (Bs)
                </label>
                <input
                  type="number"
                  min={1}
                  step={0.5}
                  required
                  value={montoBs}
                  onChange={(e) => setMontoBs(Number(e.target.value) || 0)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white font-mono"
                />
              </div>
            </div>
            <div>
              <label className="block font-semibold text-slate-600 dark:text-slate-300 mb-1">
                Categoría
              </label>
              <select
                value={categoria}
                onChange={(e) => setCategoria(e.target.value as FinanceMovement['categoria'])}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
              >
                <option value="Flete y Transporte">Flete y Transporte</option>
                <option value="Operación Almacén">Operación Almacén</option>
                <option value="Compra Fábrica TIGRE">Compra Fábrica TIGRE</option>
                <option value="Cobro Crédito">Cobro Crédito</option>
              </select>
            </div>
            <div>
              <label className="block font-semibold text-slate-600 dark:text-slate-300 mb-1">
                Descripción *
              </label>
              <input
                required
                value={descripcion}
                onChange={(e) => setDescripcion(e.target.value)}
                placeholder="Ej: Pago flete camión descarga 300 barras PVC"
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-600 dark:text-slate-300 mb-1">
                Método de pago
              </label>
              <input
                value={metodo}
                onChange={(e) => setMetodo(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
              />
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
                Guardar
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
