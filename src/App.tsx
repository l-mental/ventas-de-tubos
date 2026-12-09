import React, { useState } from 'react';
import { X } from 'lucide-react';
import { Sidebar } from './components/Layout/Sidebar';
import { TopBar } from './components/Layout/TopBar';
import { AuditView } from './components/Views/AuditView';
import { CatalogView } from './components/Views/CatalogView';
import { ClientsView } from './components/Views/ClientsView';
import { DashboardView } from './components/Views/DashboardView';
import { FinancesView } from './components/Views/FinancesView';
import { KardexView } from './components/Views/KardexView';
import { PosView } from './components/Views/PosView';
import { PurchasesView } from './components/Views/PurchasesView';
import { QuotesView } from './components/Views/QuotesView';
import { SalesHistoryView } from './components/Views/SalesHistoryView';
import { TeamView } from './components/Views/TeamView';
import { InventoryProvider, useInventory } from './store/useInventoryStore';
import { TabId } from './types/inventory';

const AppShell: React.FC = () => {
  const { toasts, dismissToast, resetDemoData } = useInventory();
  const [activeTab, setActiveTab] = useState<TabId>('tablero');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [newQuoteSignal, setNewQuoteSignal] = useState(0);
  const [resetModalOpen, setResetModalOpen] = useState(false);

  const handleOpenNewQuote = () => {
    setActiveTab('cotizaciones');
    setNewQuoteSignal((n) => n + 1);
  };

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <Sidebar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
        onOpenResetModal={() => setResetModalOpen(true)}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <TopBar
          onOpenMobileMenu={() => setMobileOpen(true)}
          onNewQuote={handleOpenNewQuote}
        />

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1440px] w-full mx-auto">
          {activeTab === 'tablero' && (
            <DashboardView onNavigate={setActiveTab} onNewQuote={handleOpenNewQuote} />
          )}
          {activeTab === 'pos' && <PosView />}
          {activeTab === 'cotizaciones' && <QuotesView openNewQuoteSignal={newQuoteSignal} />}
          {activeTab === 'catalogo' && <CatalogView />}
          {activeTab === 'kardex' && <KardexView />}
          {activeTab === 'compras' && <PurchasesView />}
          {activeTab === 'ventas' && <SalesHistoryView />}
          {activeTab === 'clientes' && <ClientsView />}
          {activeTab === 'finanzas' && <FinancesView />}
          {activeTab === 'equipo' && <TeamView />}
          {activeTab === 'auditoria' && <AuditView />}
        </main>
      </div>

      {/* Toast Notifications */}
      <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm no-print">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`px-4 py-3 rounded-xl shadow-lg border text-xs font-semibold flex items-center justify-between gap-3 ${
              t.type === 'error'
                ? 'bg-rose-600 text-white border-rose-700'
                : t.type === 'info'
                ? 'bg-slate-900 text-white border-slate-700'
                : 'bg-emerald-600 text-white border-emerald-700'
            }`}
          >
            <span>{t.text}</span>
            <button
              type="button"
              onClick={() => dismissToast(t.id)}
              className="opacity-80 hover:opacity-100 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        ))}
      </div>

      {/* Reset Demo Confirmation Modal */}
      {resetModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Restablecer datos iniciales TIGRE
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Se restaurará el catálogo de tubos y cañerías TIGRE en Bolivianos (Bs), ventas y cotizaciones de ejemplo.
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setResetModalOpen(false)}
                className="px-4 py-2 rounded-lg text-xs font-semibold border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => {
                  resetDemoData();
                  setResetModalOpen(false);
                }}
                className="px-4 py-2 rounded-lg text-xs font-semibold bg-rose-600 hover:bg-rose-700 text-white cursor-pointer"
              >
                Restablecer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default function App() {
  return (
    <InventoryProvider>
      <AppShell />
    </InventoryProvider>
  );
}
