import { useEffect, useState } from 'react';
import { AlertCircle, CheckCircle2, X } from 'lucide-react';
import { AppShell, NavSection } from './components/AppShell';
import { ChemicalStockBoard } from './components/ChemicalStockBoard';
import { FieldMroWorkspace } from './components/FieldMroWorkspace';
import { LoginView } from './components/LoginView';
import { LogisticsDashboard } from './components/LogisticsDashboard';
import { MroFormModal } from './components/MroFormModal';
import { MroPrintModal } from './components/MroPrintModal';
import { ReportsView } from './components/ReportsView';
import { SettingsView } from './components/SettingsView';
import { SupervisorDashboard } from './components/SupervisorDashboard';
import { MroProvider, useMro } from './context/MroContext';
import { MroDocument } from './types/mro';
import { toLocalDateKey } from './utils/formatters';

interface ToastMessage {
  id: number;
  text: string;
  isError?: boolean;
}

function AppContent() {
  const { currentUser, gsDailyMap, mros, approveMro } = useMro();
  const [activeSection, setActiveSection] = useState<NavSection>('workspace');
  const [formModalOpen, setFormModalOpen] = useState(false);
  const [editingMro, setEditingMro] = useState<MroDocument | null>(null);
  const [printTarget, setPrintTarget] = useState<{
    mro: MroDocument;
    gsStatus?: 'Belum Input GS' | 'Sudah Input GS';
  } | null>(null);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  useEffect(() => {
    if (!currentUser) return;
    if (currentUser.role === 'logistik') {
      setActiveSection('logistics_gs');
    } else {
      setActiveSection('workspace');
    }
  }, [currentUser?.username, currentUser?.role]);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 4000);
    return () => clearTimeout(timer);
  }, [toast]);

  const notify = (text: string, isError = false) => {
    setToast({ id: Date.now(), text, isError });
  };

  const handleOpenCreate = () => {
    setEditingMro(null);
    setFormModalOpen(true);
  };

  const handleOpenEdit = (mro: MroDocument) => {
    setEditingMro(mro);
    setFormModalOpen(true);
  };

  const handlePrintMro = (
    mro: MroDocument,
    explicitGsStatus?: 'Belum Input GS' | 'Sudah Input GS'
  ) => {
    let resolvedGsStatus = explicitGsStatus;
    if (!resolvedGsStatus && mro.type === 'kimia') {
      const dateKey = toLocalDateKey(mro.requestedAt);
      resolvedGsStatus = gsDailyMap[dateKey]?.status || 'Belum Input GS';
    }
    setPrintTarget({ mro, gsStatus: resolvedGsStatus });
  };

  if (!currentUser) {
    return <LoginView />;
  }

  const logisticsTab: 'gs' | 'sparepart' | 'stok_master' | 'semua' =
    activeSection === 'logistics_sparepart'
      ? 'sparepart'
      : activeSection === 'logistics_stok_master'
      ? 'stok_master'
      : activeSection === 'logistics_all'
      ? 'semua'
      : 'gs';

  const handleLogisticsTabChange = (
    tab: 'gs' | 'sparepart' | 'stok_master' | 'semua'
  ) => {
    if (tab === 'gs') setActiveSection('logistics_gs');
    else if (tab === 'sparepart') setActiveSection('logistics_sparepart');
    else if (tab === 'stok_master') setActiveSection('logistics_stok_master');
    else setActiveSection('logistics_all');
  };

  return (
    <>
      {/* Hide entire app shell during window.print() when print modal is active */}
      <div className={printTarget ? 'no-print' : ''}>
        <AppShell
          activeSection={activeSection}
          onNavigate={setActiveSection}
          onOpenCreate={
            currentUser.role === 'operator' || currentUser.role === 'teknisi'
              ? handleOpenCreate
              : undefined
          }
        >
          {activeSection === 'settings' ? (
            <SettingsView onNotify={(msg) => notify(msg)} />
          ) : currentUser.role === 'logistik' ? (
            activeSection === 'logistics_reports' ? (
              <ReportsView onNotify={notify} />
            ) : (
              <LogisticsDashboard
                activeTab={logisticsTab}
                onTabChange={handleLogisticsTabChange}
                onPrintMro={handlePrintMro}
                onEditMro={handleOpenEdit}
                onNotify={notify}
              />
            )
          ) : currentUser.role === 'plantmanager' ? (
            activeSection === 'pm_stock' ? (
              <ChemicalStockBoard canEdit={false} />
            ) : activeSection === 'pm_reports' ? (
              <ReportsView onNotify={notify} />
            ) : (
              <SupervisorDashboard onPrintMro={handlePrintMro} onNotify={notify} />
            )
          ) : (
            <FieldMroWorkspace
              onOpenCreate={handleOpenCreate}
              onPrintMro={handlePrintMro}
            />
          )}
        </AppShell>

        <MroFormModal
          isOpen={formModalOpen}
          editingMro={editingMro}
          onClose={() => {
            setFormModalOpen(false);
            setEditingMro(null);
          }}
          onSuccess={(msg) => notify(msg)}
        />
      </div>

      <MroPrintModal
        mro={
          printTarget
            ? mros.find((m) => m.id === printTarget.mro.id) || printTarget.mro
            : null
        }
        gsStatus={printTarget?.gsStatus}
        onApprove={
          currentUser.role === 'plantmanager'
            ? (targetMro) => {
                const res = approveMro(targetMro.id);
                notify(res.message, !res.ok);
              }
            : undefined
        }
        onClose={() => setPrintTarget(null)}
      />

      {toast && (
        <div
          className={`no-print fixed bottom-18 lg:bottom-6 right-4 left-4 sm:left-auto sm:max-w-md z-50 px-4 py-3 rounded-xl shadow-lg border flex items-center justify-between gap-3 text-xs sm:text-sm font-semibold ${
            toast.isError
              ? 'bg-rose-900 text-white border-rose-700'
              : 'bg-slate-900 text-white border-slate-700'
          }`}
          role="status"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            {toast.isError ? (
              <AlertCircle className="w-4 h-4 text-rose-300 shrink-0" />
            ) : (
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            )}
            <span className="truncate">{toast.text}</span>
          </div>
          <button
            type="button"
            onClick={() => setToast(null)}
            className="text-slate-300 hover:text-white shrink-0 cursor-pointer"
            aria-label="Tutup notifikasi"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}
    </>
  );
}

export default function App() {
  return (
    <MroProvider>
      <AppContent />
    </MroProvider>
  );
}
