import React from 'react';
import { FileText, Menu, Moon, Sun } from 'lucide-react';
import { useInventory } from '../../store/useInventoryStore';

interface TopBarProps {
  onOpenMobileMenu: () => void;
  onNewQuote: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({ onOpenMobileMenu, onNewQuote }) => {
  const { darkMode, toggleDarkMode } = useInventory();

  return (
    <header className="sticky top-0 z-30 h-16 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-4 lg:px-8 flex items-center justify-between gap-4 no-print">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Abrir menú lateral"
          className="lg:hidden p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          <Menu className="w-5 h-5" />
        </button>
        <div className="flex items-center gap-2 text-xs sm:text-[13px] text-slate-600 dark:text-slate-300 truncate">
          <span className="font-bold tracking-tight text-slate-900 dark:text-white whitespace-nowrap">
            TIGRE BOLIVIA · TUBOS Y CAÑERÍAS
          </span>
          <span aria-hidden="true" className="hidden sm:inline text-slate-400">
            ·
          </span>
          <span className="hidden sm:inline whitespace-nowrap">
            Catálogo en Bolivianos (Bs)
          </span>
          <span aria-hidden="true" className="hidden md:inline text-slate-400">
            ·
          </span>
          <span className="hidden md:inline whitespace-nowrap">
            Cotizaciones PDF en Bolivianos (Bs)
          </span>
        </div>
      </div>

      <div className="flex items-center gap-2.5 shrink-0">
        <button
          type="button"
          onClick={toggleDarkMode}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          {darkMode ? <Sun className="w-3.5 h-3.5 text-amber-400" /> : <Moon className="w-3.5 h-3.5" />}
          <span>{darkMode ? 'Modo claro' : 'Modo oscuro'}</span>
        </button>

        <button
          type="button"
          onClick={onNewQuote}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold bg-orange-600 hover:bg-orange-700 text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <FileText className="w-3.5 h-3.5" />
          <span>Nueva cotización PDF</span>
        </button>
      </div>
    </header>
  );
};
