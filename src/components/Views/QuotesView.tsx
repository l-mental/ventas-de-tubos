import React, { useEffect, useState } from 'react';
import { ArrowRightCircle, Download, Plus, Trash2 } from 'lucide-react';
import { useInventory } from '../../store/useInventoryStore';
import { CartItem, PaymentMethod, SaleUnitMode } from '../../types/inventory';
import { formatBs, formatDateShort } from '../../utils/format';
import { downloadQuotePdf } from '../../utils/pdfGenerator';

interface QuotesViewProps {
  openNewQuoteSignal: number;
}

export const QuotesView: React.FC<QuotesViewProps> = ({ openNewQuoteSignal }) => {
  const { quotes, clients, products, saveQuote, convertQuoteToSale, deleteQuote } = useInventory();
  const [builderOpen, setBuilderOpen] = useState(false);
  const [clienteId, setClienteId] = useState(clients[0]?.id ?? 'consumidor-final');
  const [obraReferencia, setObraReferencia] = useState('');
  const [validezDias, setValidezDias] = useState(10);
  const [descuentoBs, setDescuentoBs] = useState(0);
  const [notas, setNotas] = useState('Entrega en almacén o coordinación de transporte a obra.');
  const [items, setItems] = useState<CartItem[]>([]);
  const [selectedProdId, setSelectedProdId] = useState(products[0]?.id ?? '');
  const [selectedMode, setSelectedMode] = useState<SaleUnitMode>('barra');
  const [selectedQty, setSelectedQty] = useState(10);

  useEffect(() => {
    if (openNewQuoteSignal > 0) {
      setBuilderOpen(true);
    }
  }, [openNewQuoteSignal]);

  const handleAddItem = () => {
    const prod = products.find((p) => p.id === selectedProdId);
    if (!prod || selectedQty <= 0) return;
    const mode: SaleUnitMode =
      prod.tipo === 'tubo' ? selectedMode : 'pieza';
    const unitPrice =
      mode === 'metro' && prod.precioMetroBs ? prod.precioMetroBs : prod.precioVentaBs;

    setItems((prev) => [
      ...prev,
      {
        productId: prod.id,
        sku: prod.sku,
        nombre: prod.nombre,
        diametroNominal: prod.diametroNominal,
        presionClase: prod.presionClase,
        tipo: prod.tipo,
        unitMode: mode,
        longitudBarraM: prod.longitudBarraM,
        cantidad: selectedQty,
        precioUnitarioBs: unitPrice,
        subtotalBs: Number((selectedQty * unitPrice).toFixed(2)),
      },
    ]);
  };

  const subtotalBs = items.reduce((acc, i) => acc + i.subtotalBs, 0);
  const totalBs = Math.max(0, Number((subtotalBs - descuentoBs).toFixed(2)));

  const handleSaveQuote = (e: React.FormEvent) => {
    e.preventDefault();
    if (items.length === 0) return;
    const saved = saveQuote({
      clienteId,
      obraReferencia,
      validezDias,
      items,
      descuentoBs,
      notas,
    });
    downloadQuotePdf(saved);
    setBuilderOpen(false);
    setItems([]);
    setObraReferencia('');
    setDescuentoBs(0);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Cotizaciones PDF (Bs)
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Emisión de proformas técnicas en Bolivianos para obras civiles, ferreterías e instalaciones.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setBuilderOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold bg-orange-600 hover:bg-orange-700 text-white cursor-pointer whitespace-nowrap self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          Nueva cotización PDF
        </button>
      </div>

      {/* Quotes List */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                <th className="py-3 px-4">N° Proforma</th>
                <th className="py-3 px-4">Fecha</th>
                <th className="py-3 px-4">Cliente / Obra</th>
                <th className="py-3 px-4">Ítems</th>
                <th className="py-3 px-4">Estado</th>
                <th className="py-3 px-4 text-right">Total (Bs)</th>
                <th className="py-3 px-4 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
              {quotes.map((q) => (
                <tr key={q.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                  <td className="py-3 px-4 font-mono font-bold text-slate-900 dark:text-white whitespace-nowrap">
                    {q.numero}
                  </td>
                  <td className="py-3 px-4 text-slate-500 dark:text-slate-400 whitespace-nowrap tabular-nums">
                    {formatDateShort(q.fecha)} ({q.validezDias}d)
                  </td>
                  <td className="py-3 px-4">
                    <div className="font-semibold text-slate-900 dark:text-white">
                      {q.clienteNombre}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                      {q.obraReferencia || 'Sin referencia de obra'}
                    </div>
                  </td>
                  <td className="py-3 px-4 text-slate-600 dark:text-slate-300 tabular-nums">
                    {q.items.length} líneas
                  </td>
                  <td className="py-3 px-4 font-semibold">
                    <span
                      className={
                        q.estado === 'Convertida'
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : 'text-amber-600 dark:text-amber-400'
                      }
                    >
                      {q.estado}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right font-mono font-bold tabular-nums text-slate-900 dark:text-white whitespace-nowrap">
                    {formatBs(q.totalBs)}
                  </td>
                  <td className="py-3 px-4 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => downloadQuotePdf(q)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 font-semibold cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5 text-orange-600" />
                        PDF
                      </button>
                      {q.estado !== 'Convertida' && (
                        <button
                          type="button"
                          onClick={() => {
                            const metodo: PaymentMethod = 'Transferencia';
                            convertQuoteToSale(q.id, metodo);
                          }}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-emerald-600 hover:bg-emerald-700 text-white font-semibold cursor-pointer"
                        >
                          <ArrowRightCircle className="w-3.5 h-3.5" />
                          Vender
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => deleteQuote(q.id)}
                        className="p-1.5 rounded-md text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/50 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {quotes.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-sm text-slate-400">
                    No hay cotizaciones registradas aún.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create Quote Modal */}
      {builderOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveQuote}
            className="w-full max-w-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4 max-h-[92vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <div>
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                  Nueva Cotización PDF en Bolivianos (Bs)
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Al guardar se descargará automáticamente el archivo PDF profesional.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setBuilderOpen(false)}
                className="text-xs font-semibold text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
              >
                Cerrar
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div className="sm:col-span-2">
                <label className="block font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  Cliente / Empresa
                </label>
                <select
                  value={clienteId}
                  onChange={(e) => setClienteId(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                >
                  {clients.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.nombre}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  Validez (días)
                </label>
                <input
                  type="number"
                  min={1}
                  value={validezDias}
                  onChange={(e) => setValidezDias(Number(e.target.value) || 7)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white font-mono"
                />
              </div>
              <div className="sm:col-span-3">
                <label className="block font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  Proyecto / Obra de referencia
                </label>
                <input
                  value={obraReferencia}
                  onChange={(e) => setObraReferencia(e.target.value)}
                  placeholder="Ej: Red Hidrosanitaria Edificio Central / Riego Sector B"
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                />
              </div>
            </div>

            {/* Add Line Item */}
            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 space-y-2.5">
              <div className="text-xs font-bold text-slate-700 dark:text-slate-200">
                Agregar tubería o accesorio TIGRE
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 text-xs">
                <select
                  value={selectedProdId}
                  onChange={(e) => setSelectedProdId(e.target.value)}
                  className="sm:col-span-6 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                >
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.sku} · {p.nombre} ({formatBs(p.precioVentaBs)})
                    </option>
                  ))}
                </select>
                <select
                  value={selectedMode}
                  onChange={(e) => setSelectedMode(e.target.value as SaleUnitMode)}
                  className="sm:col-span-2 px-2 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                >
                  <option value="barra">Barra</option>
                  <option value="metro">Metro</option>
                  <option value="pieza">Pieza</option>
                </select>
                <input
                  type="number"
                  min={1}
                  value={selectedQty}
                  onChange={(e) => setSelectedQty(Math.max(1, Number(e.target.value) || 1))}
                  className="sm:col-span-2 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white font-mono"
                />
                <button
                  type="button"
                  onClick={handleAddItem}
                  className="sm:col-span-2 px-3 py-2 rounded-lg bg-slate-900 dark:bg-blue-700 text-white font-semibold hover:opacity-90 cursor-pointer"
                >
                  + Añadir
                </button>
              </div>
            </div>

            {/* Items Table */}
            {items.length > 0 && (
              <div className="border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
                <table className="w-full text-xs text-left">
                  <thead className="bg-slate-50 dark:bg-slate-950/60 border-b border-slate-200 dark:border-slate-800">
                    <tr>
                      <th className="py-2 px-3">Producto</th>
                      <th className="py-2 px-3 text-right">Cant.</th>
                      <th className="py-2 px-3 text-right">P. Unit</th>
                      <th className="py-2 px-3 text-right">Subtotal</th>
                      <th className="py-2 px-3" />
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {items.map((it, idx) => (
                      <tr key={`${it.sku}-${idx}`}>
                        <td className="py-2 px-3 font-medium text-slate-900 dark:text-white">
                          {it.nombre}
                        </td>
                        <td className="py-2 px-3 text-right font-mono tabular-nums">
                          {it.cantidad} {it.unitMode}
                        </td>
                        <td className="py-2 px-3 text-right font-mono tabular-nums">
                          {formatBs(it.precioUnitarioBs)}
                        </td>
                        <td className="py-2 px-3 text-right font-mono font-bold tabular-nums">
                          {formatBs(it.subtotalBs)}
                        </td>
                        <td className="py-2 px-3 text-right">
                          <button
                            type="button"
                            onClick={() => setItems((prev) => prev.filter((_, i) => i !== idx))}
                            className="text-rose-500 hover:underline cursor-pointer"
                          >
                            Quitar
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  Notas de entrega / condiciones
                </label>
                <input
                  value={notas}
                  onChange={(e) => setNotas(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    Descuento (Bs)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={descuentoBs}
                    onChange={(e) => setDescuentoBs(Math.max(0, Number(e.target.value) || 0))}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white font-mono"
                  />
                </div>
                <div className="flex flex-col justify-end text-right">
                  <span className="text-slate-500">Total Proforma</span>
                  <span className="text-lg font-bold font-mono text-orange-600 dark:text-orange-400">
                    {formatBs(totalBs)}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2.5 pt-3 border-t border-slate-100 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setBuilderOpen(false)}
                className="px-4 py-2 rounded-lg text-xs font-semibold border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={items.length === 0}
                className="px-4 py-2 rounded-lg text-xs font-semibold bg-orange-600 hover:bg-orange-700 disabled:opacity-40 text-white cursor-pointer"
              >
                Guardar y Descargar PDF
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
