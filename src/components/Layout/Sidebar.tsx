import React from 'react';
import {
  ArrowLeftRight,
  Calculator,
  ClipboardCheck,
  DollarSign,
  FileText,
  History,
  LayoutGrid,
  LogOut,
  Package,
  ShieldCheck,
  ShoppingCart,
  Users,
  X,
} from 'lucide-react';
import { TabId } from '../../types/inventory';
import { useInventory } from '../../store/useInventoryStore';

interface SidebarProps {
  activeTab: TabId;
  onSelectTab: (tab: TabId) => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onOpenResetModal: () => void;
}

interface NavItem {
  id: TabId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  suffix?: string;
}

const PRIMARY_ITEMS: NavItem[] = [
  { id: 'tablero', label: 'Tablero', icon: LayoutGrid },
  { id: 'pos', label: 'POS Mostrador', icon: Calculator },
  { id: 'cotizaciones', label: 'Cotizaciones PDF', icon: FileText, suffix: 'Bs' },
];

const WAREHOUSE_ITEMS: NavItem[] = [
  { id: 'catalogo', label: 'Catálogo y Ubicación', icon: Package, suffix: 'Bs' },
  { id: 'kardex', label: 'Kardex y Traspasos', icon: ArrowLeftRight },
  { id: 'compras', label: 'Compras', icon: ShoppingCart },
  { id: 'ventas', label: 'Historial Ventas', icon: History },
  { id: 'clientes', label: 'Clientes y Obras', icon: Users },
];

const ADMIN_ITEMS: NavItem[] = [
  { id: 'finanzas', label: 'Finanzas', icon: DollarSign },
  { id: 'equipo', label: 'Equipo y Roles', icon: ShieldCheck },
  { id: 'auditoria', label: 'Auditoría', icon: ClipboardCheck },
];

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  onSelectTab,
  mobileOpen,
  onCloseMobile,
  onOpenResetModal,
}) => {
  const { activeUser } = useInventory();

  const renderItem = (item: NavItem) => {
    const Icon = item.icon;
    const isActive = activeTab === item.id;
    return (
      <button
        key={item.id}
        type="button"
        onClick={() => {
          onSelectTab(item.id);
          onCloseMobile();
        }}
        className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg text-[13.5px] font-medium transition-colors cursor-pointer ${
          isActive
            ? 'bg-orange-600 text-white shadow-sm'
            : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
        }`}
      >
        <span className="flex items-center gap-3 truncate">
          <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-white' : 'text-slate-400'}`} />
          <span className="truncate whitespace-nowrap">{item.label}</span>
        </span>
        {item.suffix && (
          <span
            className={`text-[11px] font-mono font-semibold shrink-0 ml-2 ${
              isActive ? 'text-orange-100' : 'text-slate-400'
            }`}
          >
            {item.suffix}
          </span>
        )}
      </button>
    );
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-[#09101D] text-slate-100 border-r border-slate-800/80 select-none">
      {/* Brand Header */}
      <div className="flex items-center justify-between px-4 py-4 border-b border-slate-800/70">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-lg overflow-hidden bg-[#004A99] shrink-0 border border-blue-400/30 flex items-center justify-center">
            <img
              src="/assets/aistudio/image_3fef3563.png"
              alt="Logo TIGRE"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="min-w-0">
            <div className="text-[15px] font-bold tracking-tight text-white leading-tight truncate">
              TIGRE Bolivia
            </div>
            <div className="text-[11.5px] text-slate-400 truncate">Tubos y Cañerías</div>
          </div>
        </div>
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Cerrar menú"
          className="lg:hidden p-1.5 rounded-md text-slate-400 hover:text-white hover:bg-slate-800"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Navigation Sections */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
        <div className="space-y-1">{PRIMARY_ITEMS.map(renderItem)}</div>

        <div>
          <div className="px-3.5 pb-1.5 text-[11px] font-medium text-slate-400 tracking-wide">
            Almacén e inventario
          </div>
          <div className="space-y-1">{WAREHOUSE_ITEMS.map(renderItem)}</div>
        </div>

        <div>
          <div className="px-3.5 pb-1.5 text-[11px] font-medium text-slate-400 tracking-wide">
            Administración
          </div>
          <div className="space-y-1">{ADMIN_ITEMS.map(renderItem)}</div>
        </div>
      </nav>

      {/* Bottom User & Session */}
      <div className="p-3 border-t border-slate-800/80 space-y-2">
        <button
          type="button"
          onClick={() => {
            onSelectTab('equipo');
            onCloseMobile();
          }}
          className="w-full flex items-center gap-3 p-2.5 rounded-xl bg-slate-900/90 border border-slate-800 hover:border-slate-700 transition-colors text-left cursor-pointer"
        >
          <div className="w-8 h-8 rounded-full bg-orange-600/20 text-orange-400 font-bold text-xs flex items-center justify-center shrink-0">
            {activeUser.nombre.charAt(0).toUpperCase()}
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-xs font-semibold text-white truncate">{activeUser.nombre}</div>
            <div className="text-[11px] text-slate-400 truncate">{activeUser.cargo}</div>
          </div>
        </button>

        <button
          type="button"
          onClick={onOpenResetModal}
          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer"
        >
          <LogOut className="w-4 h-4 shrink-0" />
          <span className="whitespace-nowrap">Restablecer datos demo</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop fixed sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 h-screen sticky top-0 no-print">
        {sidebarContent}
      </aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex no-print">
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs"
            onClick={onCloseMobile}
          />
          <aside className="relative w-64 max-w-[80vw] h-full z-10">{sidebarContent}</aside>
        </div>
      )}
    </>
  );
};
