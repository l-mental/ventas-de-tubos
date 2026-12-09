import React, { useMemo, useState } from 'react';
import { PeriodFilter, TabId, TigreLinea } from '../../types/inventory';
import { useInventory } from '../../store/useInventoryStore';
import { formatBs, formatNumber } from '../../utils/format';

interface DashboardViewProps {
  onNavigate: (tab: TabId) => void;
  onNewQuote: () => void;
}

const PERIOD_OPTIONS: { id: PeriodFilter; label: string; days: number }[] = [
  { id: 'dia', label: 'Día', days: 1 },
  { id: 'semana', label: 'Semana', days: 7 },
  { id: 'mes', label: 'Mes', days: 30 },
  { id: 'bimestre', label: 'Bimestre', days: 60 },
  { id: 'trimestre', label: 'Trimestre', days: 90 },
  { id: 'anio', label: 'Año', days: 365 },
];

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

export const DashboardView: React.FC<DashboardViewProps> = ({ onNavigate, onNewQuote }) => {
  const {
    products,
    sales,
    clients,
    setCatalogLineFilter,
    setCatalogLowStockOnly,
  } = useInventory();
  const [period, setPeriod] = useState<PeriodFilter>('mes');

  const completedSales = useMemo(
    () => sales.filter((s) => s.estado === 'Completada'),
    [sales]
  );

  const totalRevenueBs = useMemo(
    () => completedSales.reduce((sum, s) => sum + s.totalBs, 0),
    [completedSales]
  );

  const totalUnits = useMemo(
    () => products.reduce((sum, p) => sum + p.stockUnidades, 0),
    [products]
  );

  const totalPipeMeters = useMemo(
    () =>
      products.reduce((sum, p) => {
        if (p.tipo === 'tubo' && p.longitudBarraM) {
          return sum + p.stockUnidades * p.longitudBarraM;
        }
        return sum;
      }, 0),
    [products]
  );

  const lowStockCount = useMemo(
    () => products.filter((p) => p.stockMinimo > 0 && p.stockUnidades <= p.stockMinimo).length,
    [products]
  );

  const periodStats = useMemo(() => {
    const selected = PERIOD_OPTIONS.find((p) => p.id === period) ?? PERIOD_OPTIONS[2];
    const cutoff = Date.now() - selected.days * 86400 * 1000;
    const filtered = completedSales.filter((s) => new Date(s.fecha).getTime() >= cutoff);
    const total = filtered.reduce((sum, s) => sum + s.totalBs, 0);
    const avg = filtered.length > 0 ? total / filtered.length : 0;
    return {
      count: filtered.length,
      total,
      avg,
    };
  }, [completedSales, period]);

  const lineDistribution = useMemo(() => {
    return TIGRE_LINES.map((linea) => {
      const items = products.filter((p) => p.linea === linea);
      const stockSum = items.reduce((acc, p) => acc + p.stockUnidades, 0);
      const metersSum = items.reduce(
        (acc, p) => (p.tipo === 'tubo' && p.longitudBarraM ? acc + p.stockUnidades * p.longitudBarraM : acc),
        0
      );
      return {
        linea,
        skus: items.length,
        stockSum,
        metersSum,
      };
    });
  }, [products]);

  const handleExploreLine = (linea: TigreLinea) => {
    setCatalogLowStockOnly(false);
    setCatalogLineFilter(linea);
    onNavigate('catalogo');
  };

  const handleViewLowStock = () => {
    setCatalogLineFilter('Todas');
    setCatalogLowStockOnly(true);
    onNavigate('catalogo');
  };

  return (
    <div className="space-y-6">
      {/* Page Header matching screenshot */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-[26px] font-bold tracking-tight text-slate-900 dark:text-white">
            Tablero Operativo
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Catálogo maestro en Bolivianos (Bs) · Control de tuberías por barra, metro lineal y accesorios TIGRE
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onNewQuote}
            className="px-4 py-2 rounded-lg text-xs font-semibold bg-orange-600 hover:bg-orange-700 text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Nueva cotización PDF
          </button>
          <button
            type="button"
            onClick={() => onNavigate('pos')}
            className="px-4 py-2 rounded-lg text-xs font-semibold bg-slate-900 hover:bg-slate-800 dark:bg-blue-700 dark:hover:bg-blue-600 text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            POS Mostrador
          </button>
          <button
            type="button"
            onClick={() => {
              setCatalogLowStockOnly(false);
              setCatalogLineFilter('Todas');
              onNavigate('catalogo');
            }}
            className="px-4 py-2 rounded-lg text-xs font-semibold border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Ver catálogo
          </button>
        </div>
      </div>

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Recaudación neta (Bs)
          </div>
          <div className="mt-2 text-2xl sm:text-[26px] font-bold text-emerald-600 dark:text-emerald-400 font-mono tabular-nums">
            {formatBs(totalRevenueBs)}
          </div>
          <div className="mt-1.5 text-xs text-slate-400 dark:text-slate-500">
            {completedSales.length} operaciones registradas
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Stock en almacén
          </div>
          <div className="mt-2 text-2xl sm:text-[26px] font-bold text-slate-900 dark:text-white font-mono tabular-nums">
            {formatNumber(totalUnits, 0)} uds
          </div>
          <div className="mt-1.5 text-xs text-slate-400 dark:text-slate-500 tabular-nums">
            {products.length} códigos TIGRE · {formatNumber(totalPipeMeters, 0)} m en cañerías
          </div>
        </div>

        <div
          onClick={() => onNavigate('clientes')}
          className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 rounded-xl p-5 cursor-pointer transition-colors"
        >
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Clientes y obras
          </div>
          <div className="mt-2 text-2xl sm:text-[26px] font-bold text-sky-600 dark:text-sky-400 font-mono tabular-nums">
            {clients.length}
          </div>
          <div className="mt-1.5 text-xs text-slate-400 dark:text-slate-500">
            Ferreterías, constructoras e instaladores
          </div>
        </div>

        <div
          onClick={handleViewLowStock}
          className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-rose-300 dark:hover:border-rose-800 rounded-xl p-5 cursor-pointer transition-colors"
        >
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Productos bajo mínimo
          </div>
          <div className="mt-2 text-2xl sm:text-[26px] font-bold text-rose-600 dark:text-rose-400 font-mono tabular-nums">
            {lowStockCount}
          </div>
          <div className="mt-1.5 text-xs text-slate-400 dark:text-slate-500">
            {lowStockCount > 0 ? 'Clic para revisar reposición urgente' : 'Todos los ítems sobre mínimo'}
          </div>
        </div>
      </div>

      {/* Period Performance Section */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 sm:p-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Desempeño por periodo (Bs)
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Resumen de operaciones y ticket promedio según ventana temporal.
            </p>
          </div>

          <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg self-start">
            {PERIOD_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setPeriod(opt.id)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  period === opt.id
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-6 pt-5 border-t border-slate-100 dark:border-slate-800">
          <div>
            <div className="text-xs text-slate-500 dark:text-slate-400">Operaciones</div>
            <div className="mt-1.5 text-2xl font-bold text-slate-900 dark:text-white font-mono tabular-nums">
              {periodStats.count}
            </div>
          </div>

          <div>
            <div className="text-xs text-slate-500 dark:text-slate-400">Total recaudado (Bs)</div>
            <div className="mt-1.5 text-2xl font-bold text-emerald-600 dark:text-emerald-400 font-mono tabular-nums">
              {formatBs(periodStats.total)}
            </div>
          </div>

          <div>
            <div className="text-xs text-slate-500 dark:text-slate-400">Ticket promedio</div>
            <div className="mt-1.5 text-2xl font-bold text-orange-600 dark:text-orange-400 font-mono tabular-nums">
              {formatBs(periodStats.avg)}
            </div>
          </div>
        </div>
      </section>

      {/* Inventory Distribution by TIGRE Line */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-5">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Distribución de inventario por línea TIGRE
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Conteo de códigos, barras y metros lineales agrupados por línea de tubería y accesorios.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setCatalogLowStockOnly(false);
              setCatalogLineFilter('Todas');
              onNavigate('catalogo');
            }}
            className="text-xs font-semibold text-orange-600 dark:text-orange-400 hover:underline self-start sm:self-auto whitespace-nowrap cursor-pointer"
          >
            Explorar todo el catálogo
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {lineDistribution.map((item) => (
            <button
              key={item.linea}
              type="button"
              onClick={() => handleExploreLine(item.linea)}
              className="text-left p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/40 hover:border-orange-400 dark:hover:border-orange-500 hover:bg-white dark:hover:bg-slate-800/60 transition-colors cursor-pointer"
            >
              <div className="text-[11px] font-bold tracking-wide text-orange-600 dark:text-orange-400 truncate">
                {item.linea}
              </div>
              <div className="mt-2 text-2xl font-bold text-slate-900 dark:text-white font-mono tabular-nums">
                {item.skus}
              </div>
              <div className="mt-1 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                {formatNumber(item.stockSum, 0)} uds
                {item.metersSum > 0 ? ` · ${formatNumber(item.metersSum, 0)} m` : ''}
              </div>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
};
