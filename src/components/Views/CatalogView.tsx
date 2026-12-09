import React, { useMemo, useState } from 'react';
import { Download, Edit3, Plus, Search, Trash2 } from 'lucide-react';
import { WAREHOUSES } from '../../data/seedData';
import { useInventory } from '../../store/useInventoryStore';
import { ProductTipo, TigreLinea, TigreProduct, WarehouseId } from '../../types/inventory';
import { exportToCsv, formatBs, formatNumber } from '../../utils/format';

const TIGRE_LINES: TigreLinea[] = [
  'Agua Fría Soldable',
  'Alcantarillado y Desagüe',
  'Roscable Alta Presión',
  'Termofusión PPR',
  'Eléctrico Conduit',
  'Riego Agrícola',
  'Conexiones y Válvulas',
  'Pegamentos y Selladores',
];

const EMPTY_FORM: Omit<TigreProduct, 'id' | 'updatedAt'> = {
  sku: '',
  nombre: '',
  linea: 'Agua Fría Soldable',
  tipo: 'tubo',
  diametroNominal: '1/2" (20 mm)',
  presionClase: 'Clase 10 · PN10',
  longitudBarraM: 6,
  colorTubo: 'Marrón',
  ubicacionAlmacen: 'Patio Tubos A-01',
  almacenId: 'almacen-central',
  unidadBase: 'Barra 6m',
  precioCompraBs: 20,
  precioVentaBs: 30,
  precioMetroBs: 5.5,
  stockUnidades: 50,
  stockMinimo: 15,
  activo: true,
};

export const CatalogView: React.FC = () => {
  const {
    products,
    saveProduct,
    deleteProduct,
    catalogLineFilter,
    setCatalogLineFilter,
    catalogLowStockOnly,
    setCatalogLowStockOnly,
  } = useInventory();

  const [search, setSearch] = useState('');
  const [tipoFilter, setTipoFilter] = useState<ProductTipo | 'todos'>('todos');
  const [warehouseFilter, setWarehouseFilter] = useState<WarehouseId | 'todos'>('todos');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | undefined>(undefined);
  const [form, setForm] = useState<Omit<TigreProduct, 'id' | 'updatedAt'>>(EMPTY_FORM);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      if (catalogLineFilter !== 'Todas' && p.linea !== catalogLineFilter) return false;
      if (tipoFilter !== 'todos' && p.tipo !== tipoFilter) return false;
      if (warehouseFilter !== 'todos' && p.almacenId !== warehouseFilter) return false;
      if (catalogLowStockOnly && p.stockUnidades > p.stockMinimo) return false;
      if (!q) return true;
      return (
        p.sku.toLowerCase().includes(q) ||
        p.nombre.toLowerCase().includes(q) ||
        p.diametroNominal.toLowerCase().includes(q) ||
        p.ubicacionAlmacen.toLowerCase().includes(q)
      );
    });
  }, [products, search, catalogLineFilter, tipoFilter, warehouseFilter, catalogLowStockOnly]);

  const openCreate = () => {
    setEditingId(undefined);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  };

  const openEdit = (p: TigreProduct) => {
    setEditingId(p.id);
    setForm({
      sku: p.sku,
      nombre: p.nombre,
      linea: p.linea,
      tipo: p.tipo,
      diametroNominal: p.diametroNominal,
      presionClase: p.presionClase,
      longitudBarraM: p.longitudBarraM,
      colorTubo: p.colorTubo,
      ubicacionAlmacen: p.ubicacionAlmacen,
      almacenId: p.almacenId,
      unidadBase: p.unidadBase,
      precioCompraBs: p.precioCompraBs,
      precioVentaBs: p.precioVentaBs,
      precioMetroBs: p.precioMetroBs,
      stockUnidades: p.stockUnidades,
      stockMinimo: p.stockMinimo,
      activo: p.activo,
    });
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.sku.trim() || !form.nombre.trim()) return;
    saveProduct({ ...form, id: editingId });
    setModalOpen(false);
  };

  const handleExportCsv = () => {
    exportToCsv(
      'catalogo-tigre-bolivia-bs.csv',
      [
        'SKU',
        'Nombre',
        'Línea',
        'Tipo',
        'Diámetro',
        'Presión/Clase',
        'Color',
        'Ubicación',
        'Stock',
        'Stock Mínimo',
        'Compra (Bs)',
        'Venta (Bs)',
        'Venta Metro (Bs)',
      ],
      filtered.map((p) => [
        p.sku,
        p.nombre,
        p.linea,
        p.tipo,
        p.diametroNominal,
        p.presionClase,
        p.colorTubo,
        p.ubicacionAlmacen,
        p.stockUnidades,
        p.stockMinimo,
        p.precioCompraBs,
        p.precioVentaBs,
        p.precioMetroBs ?? '',
      ])
    );
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Catálogo y Ubicación — TIGRE (Bs)
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Control técnico por diámetro nominal, clase de presión, longitud de barra y patio de almacenaje.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            Exportar CSV
          </button>
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold bg-orange-600 hover:bg-orange-700 text-white cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" />
            Nuevo producto
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 flex flex-col lg:flex-row gap-3 lg:items-center">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar SKU, medida (1/2, 110mm), rack o descripción..."
            className="w-full pl-9 pr-3 py-2 text-xs sm:text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={catalogLineFilter}
            onChange={(e) => setCatalogLineFilter(e.target.value as TigreLinea | 'Todas')}
            className="px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100"
          >
            <option value="Todas">Todas las líneas</option>
            {TIGRE_LINES.map((l) => (
              <option key={l} value={l}>
                {l}
              </option>
            ))}
          </select>

          <select
            value={tipoFilter}
            onChange={(e) => setTipoFilter(e.target.value as ProductTipo | 'todos')}
            className="px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100"
          >
            <option value="todos">Tubos y accesorios</option>
            <option value="tubo">Solo Tubos / Cañerías</option>
            <option value="accesorio">Conexiones / Válvulas</option>
            <option value="adhesivo">Pegamentos / Selladores</option>
          </select>

          <select
            value={warehouseFilter}
            onChange={(e) => setWarehouseFilter(e.target.value as WarehouseId | 'todos')}
            className="px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100"
          >
            <option value="todos">Todos los almacenes</option>
            {WAREHOUSES.map((w) => (
              <option key={w.id} value={w.id}>
                {w.nombre}
              </option>
            ))}
          </select>

          <label className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 cursor-pointer">
            <input
              type="checkbox"
              checked={catalogLowStockOnly}
              onChange={(e) => setCatalogLowStockOnly(e.target.checked)}
              className="accent-orange-600"
            />
            Bajo mínimo
          </label>
        </div>
      </div>

      {/* Data Table */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                <th className="py-3 px-4">SKU</th>
                <th className="py-3 px-4">Producto TIGRE / Especificación</th>
                <th className="py-3 px-4">Ubicación</th>
                <th className="py-3 px-4 text-right">Stock</th>
                <th className="py-3 px-4 text-right">Costo (Bs)</th>
                <th className="py-3 px-4 text-right">Venta (Bs)</th>
                <th className="py-3 px-4 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
              {filtered.map((p) => {
                const isLow = p.stockUnidades <= p.stockMinimo;
                const totalMeters =
                  p.tipo === 'tubo' && p.longitudBarraM ? p.stockUnidades * p.longitudBarraM : null;
                return (
                  <tr
                    key={p.id}
                    className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors"
                  >
                    <td className="py-3 px-4 font-mono font-semibold text-blue-700 dark:text-blue-400 whitespace-nowrap">
                      {p.sku}
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-semibold text-slate-900 dark:text-white">{p.nombre}</div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                        {p.linea} · {p.diametroNominal} · {p.presionClase} · {p.colorTubo}
                      </div>
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <div className="font-medium text-slate-800 dark:text-slate-200">
                        {p.ubicacionAlmacen}
                      </div>
                      <div className="text-[11px] text-slate-400">
                        {WAREHOUSES.find((w) => w.id === p.almacenId)?.nombre}
                      </div>
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap font-mono tabular-nums">
                      <div
                        className={`font-bold ${
                          isLow ? 'text-rose-600 dark:text-rose-400' : 'text-slate-900 dark:text-white'
                        }`}
                      >
                        {formatNumber(p.stockUnidades, p.stockUnidades % 1 === 0 ? 0 : 1)} {p.unidadBase}
                      </div>
                      <div className="text-[11px] text-slate-400">
                        {totalMeters !== null ? `${formatNumber(totalMeters, 0)} m · ` : ''}
                        Mín: {p.stockMinimo}
                      </div>
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap font-mono tabular-nums text-slate-600 dark:text-slate-300">
                      {formatBs(p.precioCompraBs)}
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap font-mono tabular-nums">
                      <div className="font-bold text-emerald-600 dark:text-emerald-400">
                        {formatBs(p.precioVentaBs)}
                      </div>
                      {p.precioMetroBs && (
                        <div className="text-[11px] text-slate-400">{formatBs(p.precioMetroBs)} / m</div>
                      )}
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEdit(p)}
                          aria-label={`Editar ${p.nombre}`}
                          className="p-1.5 rounded-md border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteProduct(p.id)}
                          aria-label={`Eliminar ${p.nombre}`}
                          className="p-1.5 rounded-md border border-slate-200 dark:border-slate-700 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/50 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}

              {filtered.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-sm text-slate-400">
                    No existen registros que coincidan con los filtros seleccionados.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add/Edit Product Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleSubmit}
            className="w-full max-w-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4 max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                {editingId ? 'Editar Producto TIGRE' : 'Nuevo Producto TIGRE (Bs)'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="text-xs font-semibold text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
              >
                Cerrar
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  Código SKU *
                </label>
                <input
                  required
                  value={form.sku}
                  onChange={(e) => setForm({ ...form, sku: e.target.value })}
                  placeholder="Ej: TIG-AF-40-6M"
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white font-mono"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  Línea TIGRE *
                </label>
                <select
                  value={form.linea}
                  onChange={(e) => setForm({ ...form, linea: e.target.value as TigreLinea })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                >
                  {TIGRE_LINES.map((l) => (
                    <option key={l} value={l}>
                      {l}
                    </option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-2">
                <label className="block font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  Descripción completa *
                </label>
                <input
                  required
                  value={form.nombre}
                  onChange={(e) => setForm({ ...form, nombre: e.target.value })}
                  placeholder='Ej: Tubo PVC Agua Fría Soldable 1 1/4" x 6m'
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  Tipo de artículo
                </label>
                <select
                  value={form.tipo}
                  onChange={(e) => setForm({ ...form, tipo: e.target.value as ProductTipo })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                >
                  <option value="tubo">Tubo / Cañería</option>
                  <option value="accesorio">Conexión / Válvula</option>
                  <option value="adhesivo">Adhesivo / Sellador</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  Diámetro nominal
                </label>
                <input
                  value={form.diametroNominal}
                  onChange={(e) => setForm({ ...form, diametroNominal: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  Presión / Clase
                </label>
                <input
                  value={form.presionClase}
                  onChange={(e) => setForm({ ...form, presionClase: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  Color / Identificación
                </label>
                <input
                  value={form.colorTubo}
                  onChange={(e) => setForm({ ...form, colorTubo: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  Almacén
                </label>
                <select
                  value={form.almacenId}
                  onChange={(e) => setForm({ ...form, almacenId: e.target.value as WarehouseId })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                >
                  {WAREHOUSES.map((w) => (
                    <option key={w.id} value={w.id}>
                      {w.nombre}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  Ubicación (Patio / Rack)
                </label>
                <input
                  value={form.ubicacionAlmacen}
                  onChange={(e) => setForm({ ...form, ubicacionAlmacen: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  Unidad base
                </label>
                <input
                  value={form.unidadBase}
                  onChange={(e) => setForm({ ...form, unidadBase: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  Longitud barra (m)
                </label>
                <input
                  type="number"
                  min={0}
                  step={0.5}
                  value={form.longitudBarraM ?? 0}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      longitudBarraM: Number(e.target.value) > 0 ? Number(e.target.value) : null,
                    })
                  }
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white font-mono"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  Costo compra (Bs)
                </label>
                <input
                  type="number"
                  min={0}
                  step={0.1}
                  value={form.precioCompraBs}
                  onChange={(e) => setForm({ ...form, precioCompraBs: Number(e.target.value) || 0 })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white font-mono"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  Precio venta (Bs)
                </label>
                <input
                  type="number"
                  min={0}
                  step={0.1}
                  value={form.precioVentaBs}
                  onChange={(e) => setForm({ ...form, precioVentaBs: Number(e.target.value) || 0 })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white font-mono"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  Precio por metro (Bs, opcional)
                </label>
                <input
                  type="number"
                  min={0}
                  step={0.1}
                  value={form.precioMetroBs ?? 0}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      precioMetroBs: Number(e.target.value) > 0 ? Number(e.target.value) : null,
                    })
                  }
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white font-mono"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  Stock actual
                </label>
                <input
                  type="number"
                  min={0}
                  step={0.5}
                  value={form.stockUnidades}
                  onChange={(e) => setForm({ ...form, stockUnidades: Number(e.target.value) || 0 })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white font-mono"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  Stock mínimo alerta
                </label>
                <input
                  type="number"
                  min={0}
                  value={form.stockMinimo}
                  onChange={(e) => setForm({ ...form, stockMinimo: Number(e.target.value) || 0 })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white font-mono"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2.5 pt-3 border-t border-slate-100 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="px-4 py-2 rounded-lg text-xs font-semibold border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg text-xs font-semibold bg-orange-600 hover:bg-orange-700 text-white cursor-pointer"
              >
                {editingId ? 'Guardar cambios' : 'Crear producto'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
