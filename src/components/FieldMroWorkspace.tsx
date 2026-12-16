import { useMemo, useState } from 'react';
import { AlertTriangle, Edit3, FileText, Plus, ShieldCheck } from 'lucide-react';
import { useMro } from '../context/MroContext';
import { MroDocument } from '../types/mro';
import {
  formatDateLongId,
  formatNumberId,
  formatTimeId,
  toLocalDateKey,
} from '../utils/formatters';
import { ChemicalStockBoard } from './ChemicalStockBoard';
import { CalendarDayBadge, MonthlyCalendar } from './MonthlyCalendar';

interface FieldMroWorkspaceProps {
  onOpenCreate: () => void;
  onEditMro: (mro: MroDocument) => void;
  onPrintMro: (mro: MroDocument) => void;
}

export function FieldMroWorkspace({
  onOpenCreate,
  onEditMro,
  onPrintMro,
}: FieldMroWorkspaceProps) {
  const { currentUser, mros } = useMro();
  const [selectedDate, setSelectedDate] = useState(() => toLocalDateKey(new Date()));
  const [subTab, setSubTab] = useState<'calendar' | 'stock'>('calendar');

  const isOperator = currentUser?.role === 'operator';

  const myMros = useMemo(() => {
    if (!currentUser) return [];
    const targetType = currentUser.role === 'operator' ? 'kimia' : 'sparepart';
    return mros
      .filter(
        (m) => m.requesterUsername === currentUser.username && m.type === targetType
      )
      .sort((a, b) => new Date(b.requestedAt).getTime() - new Date(a.requestedAt).getTime());
  }, [mros, currentUser]);

  const revisionNeededMros = useMemo(
    () => myMros.filter((m) => m.status === 'Perlu Revisi'),
    [myMros]
  );

  const calendarDayData = useMemo(() => {
    const map: Record<string, CalendarDayBadge> = {};
    for (const mro of myMros) {
      const key = toLocalDateKey(mro.requestedAt);
      if (!map[key]) {
        map[key] = { count: 1 };
      } else {
        map[key].count += 1;
      }
    }
    return map;
  }, [myMros]);

  const selectedDateMros = useMemo(() => {
    return myMros.filter((m) => toLocalDateKey(m.requestedAt) === selectedDate);
  }, [myMros, selectedDate]);

  if (!currentUser) return null;

  return (
    <div className="space-y-5">
      {/* Compact Header & Main + Buat MRO Baru Button */}
      <section className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-sky-700">
            {currentUser.name} · {currentUser.roleLabel}
          </p>
          <h1 className="mt-1 text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            {isOperator ? 'MRO Bahan Kimia Produksi' : 'MRO Material Gudang'}
          </h1>
          <p className="mt-1 text-xs text-slate-500 flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-sky-700 shrink-0" />
            <span>Tidak ada barang keluar tanpa Nomor MRO (5 digit).</span>
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenCreate}
          className="w-full sm:w-auto min-h-[52px] px-6 py-3 bg-sky-700 hover:bg-sky-800 active:scale-[0.99] text-white text-sm sm:text-base font-semibold rounded-xl flex items-center justify-center gap-2 transition-all cursor-pointer whitespace-nowrap shrink-0"
        >
          <Plus className="w-5 h-5" />
          <span>Buat MRO Baru</span>
        </button>
      </section>

      {/* Alert only if Logistik flagged an MRO as Perlu Revisi */}
      {revisionNeededMros.length > 0 && (
        <section className="bg-orange-50 border border-orange-200 rounded-2xl p-4 space-y-2.5">
          <div className="flex items-center gap-2 text-orange-900 text-xs sm:text-sm font-bold">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>
              Ada {revisionNeededMros.length} MRO ditandai Perlu Revisi oleh Logistik
            </span>
          </div>
          <div className="space-y-2">
            {revisionNeededMros.map((mro) => (
              <div
                key={mro.id}
                className="bg-white border border-orange-200 rounded-xl p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
              >
                <div className="text-xs">
                  <span className="font-mono font-bold text-slate-900">
                    No. {mro.mroNumber}
                  </span>
                  {mro.revisionNote && (
                    <span className="text-orange-800 ml-2">— {mro.revisionNote}</span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => onEditMro(mro)}
                  className="min-h-[38px] px-3.5 py-1.5 text-xs font-semibold text-white bg-orange-600 hover:bg-orange-700 rounded-lg inline-flex items-center gap-1.5 cursor-pointer self-start sm:self-auto"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>Revisi Sekarang</span>
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Optional View Switcher for Operator to inspect Chemical Stock Board */}
      {isOperator && (
        <div className="flex items-center gap-1 p-1 bg-slate-200/70 rounded-xl w-full sm:w-fit">
          <button
            type="button"
            onClick={() => setSubTab('calendar')}
            className={`flex-1 sm:flex-initial min-h-[38px] px-4 py-1.5 text-xs font-semibold rounded-lg cursor-pointer ${
              subTab === 'calendar'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Kalender MRO
          </button>
          <button
            type="button"
            onClick={() => setSubTab('stock')}
            className={`flex-1 sm:flex-initial min-h-[38px] px-4 py-1.5 text-xs font-semibold rounded-lg cursor-pointer ${
              subTab === 'stock'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Stok Bahan Kimia
          </button>
        </div>
      )}

      {isOperator && subTab === 'stock' ? (
        <ChemicalStockBoard canEdit={false} />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-6">
            <MonthlyCalendar
              selectedDate={selectedDate}
              onSelectDate={setSelectedDate}
              dayData={calendarDayData}
              subtitle="Ketuk tanggal untuk melihat daftar MRO"
            />
          </div>

          <section className="lg:col-span-6 bg-white border border-slate-200 rounded-2xl overflow-hidden">
            <div className="px-4 sm:px-5 py-3.5 border-b border-slate-200 flex items-center justify-between gap-2">
              <div>
                <h2 className="text-sm sm:text-base font-bold text-slate-900">
                  {formatDateLongId(selectedDate)}
                </h2>
                <p className="text-xs text-slate-500 font-mono tabular-nums">
                  {selectedDateMros.length} dokumen MRO
                </p>
              </div>
            </div>

            {selectedDateMros.length === 0 ? (
              <div className="p-6 text-center space-y-3">
                <p className="text-sm font-medium text-slate-700">
                  Belum ada MRO pada tanggal ini
                </p>
                <button
                  type="button"
                  onClick={onOpenCreate}
                  className="min-h-[42px] px-4 py-2 text-xs font-semibold text-sky-700 bg-sky-50 hover:bg-sky-100 rounded-xl cursor-pointer"
                >
                  + Buat MRO Baru
                </button>
              </div>
            ) : (
              <div className="divide-y divide-slate-200">
                {selectedDateMros.map((mro) => (
                  <div
                    key={mro.id}
                    className="p-4 flex flex-col gap-3 hover:bg-slate-50/70 transition-colors"
                  >
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs">
                        <span className="font-mono font-bold text-slate-900 tabular-nums">
                          No. {mro.mroNumber}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono text-slate-600 tabular-nums">
                          {formatTimeId(mro.requestedAt)} WIB
                        </span>
                        {mro.revisionHistory && mro.revisionHistory.length > 0 && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="text-slate-500">
                              Direvisi {mro.revisionHistory.length}x
                            </span>
                          </>
                        )}
                      </div>

                      <p className="text-sm text-slate-800">
                        {mro.items
                          .map(
                            (it) =>
                              `${it.productName}${
                                it.productCode ? ` [${it.productCode}]` : ''
                              } (${formatNumberId(it.quantity)} ${it.unit})`
                          )
                          .join(', ')}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onPrintMro(mro)}
                        className="min-h-[38px] px-3.5 py-1.5 text-xs font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-xl inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                      >
                        <FileText className="w-3.5 h-3.5" />
                        <span>Lihat / Cetak Form MRO</span>
                      </button>

                      {mro.status !== 'Ditolak' && (
                        <button
                          type="button"
                          onClick={() => onEditMro(mro)}
                          className="min-h-[38px] px-3.5 py-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-xl inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          <span>Revisi</span>
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
