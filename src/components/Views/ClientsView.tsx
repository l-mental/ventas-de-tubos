import React, { useState } from 'react';
import { CreditCard, Plus } from 'lucide-react';
import { useInventory } from '../../store/useInventoryStore';
import { ClientObra } from '../../types/inventory';
import { formatBs } from '../../utils/format';

export const ClientsView: React.FC = () => {
  const { clients, saveClient, registerClientPayment } = useInventory();
  const [modalOpen, setModalOpen] = useState(false);
  const [payClient, setPayClient] = useState<ClientObra | null>(null);
  const [payAmount, setPayAmount] = useState<number>(0);

  const [form, setForm] = useState<Omit<ClientObra, 'id' | 'createdAt' | 'totalCompradoBs'>>({
    nombre: '',
    tipo: 'Constructora',
    nitCi: '',
    telefono: '',
    ciudad: 'Santa Cruz',
    direccionObra: '',
    limiteCreditoBs: 10000,
    saldoPendienteBs: 0,
  });

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.nombre.trim()) return;
    saveClient(form);
    setModalOpen(false);
    setForm({
      nombre: '',
      tipo: 'Constructora',
      nitCi: '',
      telefono: '',
      ciudad: 'Santa Cruz',
      direccionObra: '',
      limiteCreditoBs: 10000,
      saldoPendienteBs: 0,
    });
  };

  const handlePay = (e: React.FormEvent) => {
    e.preventDefault();
    if (!payClient || payAmount <= 0) return;
    registerClientPayment(payClient.id, payAmount);
    setPayClient(null);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Clientes y Obras
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Directorio de constructoras, ferreterías, maestros plomeros y control de crédito en Bolivianos (Bs).
          </p>
        </div>

        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold bg-orange-600 hover:bg-orange-700 text-white cursor-pointer whitespace-nowrap self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          Nuevo cliente / obra
        </button>
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                <th className="py-3 px-4">Cliente / Razón Social</th>
                <th className="py-3 px-4">NIT / CI · Teléfono</th>
                <th className="py-3 px-4">Ciudad / Obra</th>
                <th className="py-3 px-4 text-right">Comprado (Bs)</th>
                <th className="py-3 px-4 text-right">Saldo Pendiente</th>
                <th className="py-3 px-4 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
              {clients.map((c) => (
                <tr key={c.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                  <td className="py-3 px-4">
                    <div className="font-semibold text-slate-900 dark:text-white">{c.nombre}</div>
                    <div className="text-[11px] text-slate-400">{c.tipo}</div>
                  </td>
                  <td className="py-3 px-4 font-mono text-slate-600 dark:text-slate-300 whitespace-nowrap">
                    {c.nitCi || 'S/N'} · {c.telefono}
                  </td>
                  <td className="py-3 px-4">
                    <div className="font-medium text-slate-800 dark:text-slate-200">{c.ciudad}</div>
                    <div className="text-[11px] text-slate-400">{c.direccionObra}</div>
                  </td>
                  <td className="py-3 px-4 text-right font-mono font-bold tabular-nums text-slate-900 dark:text-white whitespace-nowrap">
                    {formatBs(c.totalCompradoBs)}
                  </td>
                  <td className="py-3 px-4 text-right font-mono font-bold tabular-nums whitespace-nowrap">
                    <span
                      className={
                        c.saldoPendienteBs > 0
                          ? 'text-amber-600 dark:text-amber-400'
                          : 'text-emerald-600 dark:text-emerald-400'
                      }
                    >
                      {formatBs(c.saldoPendienteBs)}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right whitespace-nowrap">
                    {c.saldoPendienteBs > 0 ? (
                      <button
                        type="button"
                        onClick={() => {
                          setPayClient(c);
                          setPayAmount(c.saldoPendienteBs);
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-emerald-600 hover:bg-emerald-700 text-white font-semibold cursor-pointer"
                      >
                        <CreditCard className="w-3.5 h-3.5" />
                        Cobrar
                      </button>
                    ) : (
                      <span className="text-[11px] text-slate-400">Al día</span>
                    )}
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
            onSubmit={handleSave}
            className="w-full max-w-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4 text-xs"
          >
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Registrar Cliente u Obra
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="sm:col-span-2">
                <label className="block font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  Nombre o Razón Social *
                </label>
                <input
                  required
                  value={form.nombre}
                  onChange={(e) => setForm({ ...form, nombre: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  Tipo
                </label>
                <select
                  value={form.tipo}
                  onChange={(e) => setForm({ ...form, tipo: e.target.value as ClientObra['tipo'] })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                >
                  <option value="Constructora">Constructora</option>
                  <option value="Ferretería">Ferretería</option>
                  <option value="Plomero / Instalador">Plomero / Instalador</option>
                  <option value="Cooperativa / Agrícola">Cooperativa / Agrícola</option>
                  <option value="Particular">Particular</option>
                </select>
              </div>
              <div>
                <label className="block font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  NIT / CI
                </label>
                <input
                  value={form.nitCi}
                  onChange={(e) => setForm({ ...form, nitCi: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white font-mono"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  Teléfono
                </label>
                <input
                  value={form.telefono}
                  onChange={(e) => setForm({ ...form, telefono: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  Ciudad
                </label>
                <input
                  value={form.ciudad}
                  onChange={(e) => setForm({ ...form, ciudad: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  Dirección de obra / entrega
                </label>
                <input
                  value={form.direccionObra}
                  onChange={(e) => setForm({ ...form, direccionObra: e.target.value })}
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
                Guardar cliente
              </button>
            </div>
          </form>
        </div>
      )}

      {payClient && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handlePay}
            className="w-full max-w-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4 text-xs"
          >
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Registrar Cobro en Bolivianos
            </h2>
            <p className="text-slate-500">
              Cliente: <strong className="text-slate-900 dark:text-white">{payClient.nombre}</strong>
              <br />
              Saldo pendiente: <strong className="font-mono">{formatBs(payClient.saldoPendienteBs)}</strong>
            </p>
            <div>
              <label className="block font-semibold text-slate-600 dark:text-slate-300 mb-1">
                Monto a abonar (Bs)
              </label>
              <input
                type="number"
                min={1}
                max={payClient.saldoPendienteBs}
                step={0.5}
                value={payAmount}
                onChange={(e) => setPayAmount(Number(e.target.value) || 0)}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white font-mono"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setPayClient(null)}
                className="px-4 py-2 rounded-lg font-semibold border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg font-semibold bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer"
              >
                Confirmar cobro
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
