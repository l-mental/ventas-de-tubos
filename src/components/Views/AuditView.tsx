import React, { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { useInventory } from '../../store/useInventoryStore';
import { formatDateTime } from '../../utils/format';

export const AuditView: React.FC = () => {
  const { audit } = useInventory();
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return audit.filter((a) => {
      if (!q) return true;
      return (
        a.usuario.toLowerCase().includes(q) ||
        a.modulo.toLowerCase().includes(q) ||
        a.accion.toLowerCase().includes(q) ||
        a.detalle.toLowerCase().includes(q)
      );
    });
  }, [audit, search]);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          Auditoría del Sistema
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Bitácora cronológica de ventas, ajustes de inventario, compras y emisión de cotizaciones PDF.
        </p>
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4">
        <div className="relative max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filtrar por usuario, módulo o acción..."
            className="w-full pl-9 pr-3 py-2 text-xs sm:text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
          />
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                <th className="py-3 px-4">Fecha y Hora</th>
                <th className="py-3 px-4">Usuario / Rol</th>
                <th className="py-3 px-4">Módulo</th>
                <th className="py-3 px-4">Acción</th>
                <th className="py-3 px-4">Detalle</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
              {filtered.map((a) => (
                <tr key={a.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                  <td className="py-3 px-4 text-slate-500 dark:text-slate-400 whitespace-nowrap tabular-nums">
                    {formatDateTime(a.fecha)}
                  </td>
                  <td className="py-3 px-4 whitespace-nowrap">
                    <div className="font-semibold text-slate-900 dark:text-white">{a.usuario}</div>
                    <div className="text-[11px] text-slate-400">{a.rol}</div>
                  </td>
                  <td className="py-3 px-4 font-medium text-blue-700 dark:text-blue-400 whitespace-nowrap">
                    {a.modulo}
                  </td>
                  <td className="py-3 px-4 font-semibold text-slate-900 dark:text-white whitespace-nowrap">
                    {a.accion}
                  </td>
                  <td className="py-3 px-4 text-slate-600 dark:text-slate-300">{a.detalle}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
