import React, { useState } from 'react';
import { Check, Plus } from 'lucide-react';
import { WAREHOUSES } from '../../data/seedData';
import { useInventory } from '../../store/useInventoryStore';
import { StaffRole } from '../../types/inventory';
import { formatDateTime } from '../../utils/format';

const ROLES: StaffRole[] = ['Admin', 'Vendedor Mostrador', 'Almacenero', 'Cotizador Obras'];

export const TeamView: React.FC = () => {
  const { staff, activeStaffId, setActiveStaffId, saveStaffMember } = useInventory();
  const [modalOpen, setModalOpen] = useState(false);
  const [nombre, setNombre] = useState('');
  const [cargo, setCargo] = useState<StaffRole>('Vendedor Mostrador');
  const [email, setEmail] = useState('');
  const [sucursal, setSucursal] = useState(WAREHOUSES[0].nombre);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nombre.trim()) return;
    saveStaffMember({ nombre, cargo, email, sucursal, activo: true });
    setModalOpen(false);
    setNombre('');
    setEmail('');
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Equipo y Roles
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Control de operadores de mostrador, almaceneros de patio y asesores técnicos TIGRE.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold bg-orange-600 hover:bg-orange-700 text-white cursor-pointer whitespace-nowrap self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          Agregar colaborador
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {staff.map((m) => {
          const isCurrent = m.id === activeStaffId;
          return (
            <div
              key={m.id}
              className={`bg-white dark:bg-slate-900 border rounded-xl p-5 flex items-center justify-between gap-4 ${
                isCurrent
                  ? 'border-orange-500 dark:border-orange-500'
                  : 'border-slate-200 dark:border-slate-800'
              }`}
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="w-10 h-10 rounded-full bg-blue-700/10 text-blue-700 dark:text-blue-400 font-bold text-sm flex items-center justify-center shrink-0">
                  {m.nombre.charAt(0).toUpperCase()}
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-bold text-slate-900 dark:text-white truncate">
                    {m.nombre}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                    {m.cargo} · {m.sucursal}
                  </div>
                  <div className="text-[11px] text-slate-400 mt-0.5 truncate">
                    {m.email} · Último acceso: {formatDateTime(m.ultimoAcceso)}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setActiveStaffId(m.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold shrink-0 cursor-pointer inline-flex items-center gap-1.5 ${
                  isCurrent
                    ? 'bg-orange-600 text-white'
                    : 'border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}
              >
                {isCurrent && <Check className="w-3.5 h-3.5" />}
                {isCurrent ? 'Activo' : 'Usar sesión'}
              </button>
            </div>
          );
        })}
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleSubmit}
            className="w-full max-w-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4 text-xs"
          >
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Agregar Miembro al Equipo
            </h2>
            <div className="space-y-3">
              <div>
                <label className="block font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  Nombre completo *
                </label>
                <input
                  required
                  value={nombre}
                  onChange={(e) => setNombre(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  Rol operativo
                </label>
                <select
                  value={cargo}
                  onChange={(e) => setCargo(e.target.value as StaffRole)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                >
                  {ROLES.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  Correo electrónico
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  Sucursal / Patio asignado
                </label>
                <select
                  value={sucursal}
                  onChange={(e) => setSucursal(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                >
                  {WAREHOUSES.map((w) => (
                    <option key={w.id} value={w.nombre}>
                      {w.nombre}
                    </option>
                  ))}
                </select>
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
                Guardar
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
