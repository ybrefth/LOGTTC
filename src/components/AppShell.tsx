import React from 'react';
import {
  BarChart3,
  CheckSquare,
  ClipboardList,
  Database,
  Droplets,
  Layers,
  LogOut,
  PackageCheck,
  Plus,
  Settings,
} from 'lucide-react';
import { useMro } from '../context/MroContext';

export type NavSection =
  | 'workspace'
  | 'pm_stock'
  | 'pm_reports'
  | 'logistics_gs'
  | 'logistics_sparepart'
  | 'logistics_stok_master'
  | 'logistics_reports'
  | 'logistics_all'
  | 'settings';

interface AppShellProps {
  activeSection: NavSection;
  onNavigate: (section: NavSection) => void;
  onOpenCreate?: () => void;
  children: React.ReactNode;
}

export function AppShell({
  activeSection,
  onNavigate,
  onOpenCreate,
  children,
}: AppShellProps) {
  const { currentUser, logout } = useMro();
  if (!currentUser) return null;

  const canCreate = currentUser.role === 'operator' || currentUser.role === 'teknisi';
  const isLogistik = currentUser.role === 'logistik';
  const isPlantManager = currentUser.role === 'plantmanager';

  const navItems: {
    id: NavSection;
    label: string;
    mobileLabel: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = isLogistik
    ? [
        {
          id: 'logistics_gs',
          label: 'Rekap Harian GS',
          mobileLabel: 'Rekap GS',
          icon: ClipboardList,
        },
        {
          id: 'logistics_sparepart',
          label: 'Sparepart',
          mobileLabel: 'Sparepart',
          icon: PackageCheck,
        },
        {
          id: 'logistics_stok_master',
          label: 'Stok Kimia & Kode OB',
          mobileLabel: 'Stok/OB',
          icon: Database,
        },
        {
          id: 'logistics_reports',
          label: 'Laporan Weekly/Monthly',
          mobileLabel: 'Laporan',
          icon: BarChart3,
        },
        {
          id: 'logistics_all',
          label: 'Semua MRO',
          mobileLabel: 'Semua',
          icon: Layers,
        },
        {
          id: 'settings',
          label: 'Pengaturan',
          mobileLabel: 'Akun',
          icon: Settings,
        },
      ]
    : isPlantManager
    ? [
        {
          id: 'workspace',
          label: 'Antrian Approval',
          mobileLabel: 'Approval',
          icon: CheckSquare,
        },
        {
          id: 'pm_stock',
          label: 'Stok Bahan Kimia',
          mobileLabel: 'Stok Kimia',
          icon: Database,
        },
        {
          id: 'pm_reports',
          label: 'Laporan Weekly/Monthly',
          mobileLabel: 'Laporan',
          icon: BarChart3,
        },
        {
          id: 'settings',
          label: 'Pengaturan',
          mobileLabel: 'Akun',
          icon: Settings,
        },
      ]
    : [
        {
          id: 'workspace',
          label: 'Kalender MRO',
          mobileLabel: 'Kalender',
          icon: ClipboardList,
        },
        {
          id: 'settings',
          label: 'Pengaturan & Demo',
          mobileLabel: 'Akun',
          icon: Settings,
        },
      ];

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col lg:flex-row">
      {/* Desktop Left Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 bg-slate-900 text-white border-r border-slate-800 no-print">
        <div className="px-5 py-5 border-b border-slate-800 flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-sky-600 text-white flex items-center justify-center shrink-0">
            <Droplets className="w-5 h-5" />
          </div>
          <span className="text-sm font-bold tracking-tight leading-snug">
            Sistem MRO Gudang
          </span>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`w-full min-h-[44px] px-3.5 py-2.5 rounded-xl text-sm font-medium flex items-center gap-3 transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-sky-700 text-white font-semibold'
                    : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-800 space-y-3">
          <div className="text-xs">
            <p className="font-semibold text-white truncate">{currentUser.name}</p>
            <p className="text-slate-400 truncate mt-0.5">{currentUser.roleLabel}</p>
          </div>
          <button
            type="button"
            onClick={logout}
            className="w-full min-h-[40px] px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Ganti Akun / Keluar</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 h-[54px] bg-white/95 backdrop-blur-md border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between gap-4 no-print">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="lg:hidden w-7 h-7 rounded-md bg-slate-900 text-white flex items-center justify-center shrink-0">
              <Droplets className="w-4 h-4" />
            </div>
            <span className="text-sm sm:text-base font-bold text-slate-900 truncate">
              {currentUser.roleLabel}
            </span>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <span className="hidden sm:inline text-xs font-medium text-slate-500 whitespace-nowrap">
              {currentUser.name} · NPP {currentUser.npp}
            </span>
            {canCreate && onOpenCreate && (
              <button
                type="button"
                onClick={onOpenCreate}
                className="min-h-[38px] px-3.5 py-1.5 bg-sky-700 hover:bg-sky-800 text-white text-xs font-semibold rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
              >
                <Plus className="w-4 h-4" />
                <span>Buat MRO</span>
              </button>
            )}
          </div>
        </header>

        <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 py-5 sm:py-7 pb-24 lg:pb-10">
          {children}
        </main>
      </div>

      {/* Mobile Fixed Bottom Navigation Bar */}
      <nav
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 h-14 bg-white/95 backdrop-blur-md border-t border-slate-200 flex items-center justify-around px-1 no-print overflow-x-auto"
        aria-label="Navigasi Utama"
      >
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = activeSection === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              className={`flex-1 min-w-[56px] h-full flex flex-col items-center justify-center gap-0.5 cursor-pointer transition-colors ${
                active ? 'text-sky-700' : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span className="text-[10px] font-semibold tracking-tight whitespace-nowrap">
                {item.mobileLabel}
              </span>
            </button>
          );
        })}

        {canCreate && onOpenCreate && (
          <button
            type="button"
            onClick={onOpenCreate}
            className="flex-1 min-w-[60px] h-full flex flex-col items-center justify-center gap-0.5 text-sky-700 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span className="text-[10px] font-bold tracking-tight whitespace-nowrap">
              Buat MRO
            </span>
          </button>
        )}
      </nav>
    </div>
  );
}
