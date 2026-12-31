import { useMemo, useState } from 'react';
import { Check, FileText } from 'lucide-react';
import { useMro } from '../context/MroContext';
import { MroDocument, MroType } from '../types/mro';
import {
  formatDateId,
  formatDateLongId,
  formatNumberId,
  formatTimeId,
  toLocalDateKey,
} from '../utils/formatters';
import { CalendarDayBadge, MonthlyCalendar } from './MonthlyCalendar';
import { MroStatusLabel } from './StatusText';

interface SupervisorDashboardProps {
  onPrintMro: (mro: MroDocument) => void;
  onNotify: (message: string, isError?: boolean) => void;
}

export function SupervisorDashboard({ onPrintMro, onNotify }: SupervisorDashboardProps) {
  const { mros, approveMro } = useMro();
  const [typeFilter, setTypeFilter] = useState<'semua' | MroType>('semua');
  const [queueMode, setQueueMode] = useState<'pending' | 'processed'>('pending');
  const [dateScope, setDateScope] = useState<'all' | 'date'>('all');
  const [selectedDate, setSelectedDate] = useState<string>(() => toLocalDateKey(new Date()));

  // Strict gate: MROs still in 'Diperiksa Logistik' MUST NOT appear in Plant Manager queue
  const pmVisibleMros = useMemo(() => {
    return mros.filter((m) => m.status !== 'Diperiksa Logistik');
  }, [mros]);

  // Calendar markers: red if any MRO on that date is still waiting approval, green if all approved
  const calendarDayData = useMemo(() => {
    const map: Record<string, { count: number; hasPending: boolean; hasApproved: boolean }> = {};
    for (const mro of pmVisibleMros) {
      const key = toLocalDateKey(mro.requestedAt);
      if (!map[key]) {
        map[key] = { count: 0, hasPending: false, hasApproved: false };
      }
      map[key].count += 1;
      if (mro.status === 'Menunggu Approval') {
        map[key].hasPending = true;
      } else if (mro.status === 'Disetujui Plant Manager') {
        map[key].hasApproved = true;
      }
    }

    const result: Record<string, CalendarDayBadge> = {};
    for (const [key, info] of Object.entries(map)) {
      result[key] = {
        count: info.count,
        variant: info.hasPending ? 'pending' : info.hasApproved ? 'approved' : 'default',
      };
    }
    return result;
  }, [pmVisibleMros]);

  const scopedMros = useMemo(() => {
    return pmVisibleMros
      .filter((m) => (dateScope === 'date' ? toLocalDateKey(m.requestedAt) === selectedDate : true))
      .filter((m) => (typeFilter === 'semua' ? true : m.type === typeFilter))
      .sort((a, b) => new Date(b.requestedAt).getTime() - new Date(a.requestedAt).getTime());
  }, [pmVisibleMros, dateScope, selectedDate, typeFilter]);

  const pendingList = useMemo(
    () => scopedMros.filter((m) => m.status === 'Menunggu Approval'),
    [scopedMros]
  );

  const processedList = useMemo(
    () =>
      scopedMros.filter(
        (m) => m.status === 'Disetujui Plant Manager' || m.status === 'Ditolak'
      ),
    [scopedMros]
  );

  const totalPendingAllDates = useMemo(
    () => pmVisibleMros.filter((m) => m.status === 'Menunggu Approval').length,
    [pmVisibleMros]
  );

  const displayedList = queueMode === 'pending' ? pendingList : processedList;

  const handleSelectDate = (dateKey: string) => {
    setSelectedDate(dateKey);
    setDateScope('date');
    const info = calendarDayData[dateKey];
    if (info?.variant === 'pending') {
      setQueueMode('pending');
    } else if (info?.variant === 'approved') {
      setQueueMode('processed');
    }
  };

  const handleApprove = (mro: MroDocument) => {
    const res = approveMro(mro.id);
    onNotify(res.message, !res.ok);
  };

  return (
    <div className="space-y-5">
      {/* Compact Header */}
      <section className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <p className="text-xs font-semibold text-sky-700">Plant Manager</p>
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">
              Pemeriksaan &amp; Persetujuan MRO
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Hanya menampilkan MRO yang sudah diperiksa dan dikirim oleh Logistik.
            </p>
          </div>
          <span className="text-xs font-mono text-slate-600 tabular-nums">
            Antrian menunggu:{' '}
            <strong className="text-rose-700">{totalPendingAllDates}</strong>
          </span>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Calendar with red (pending) & green (approved) markers */}
        <div className="lg:col-span-4 space-y-3">
          <MonthlyCalendar
            selectedDate={selectedDate}
            onSelectDate={handleSelectDate}
            dayData={calendarDayData}
            subtitle="Ketuk tanggal untuk melihat MRO"
          />

          <div className="bg-white border border-slate-200 rounded-xl px-3.5 py-2.5 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-700">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-rose-600 shrink-0" />
              <span>Belum di-approve</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-emerald-600 shrink-0" />
              <span>Sudah di-approve</span>
            </span>
          </div>

          {dateScope === 'date' && (
            <button
              type="button"
              onClick={() => setDateScope('all')}
              className="w-full min-h-[40px] px-3 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-xl cursor-pointer"
            >
              Tampilkan Semua Tanggal
            </button>
          )}
        </div>

        {/* Right: Filters + Compact Row List */}
        <div className="lg:col-span-8 space-y-4">
          <section className="bg-white border border-slate-200 rounded-2xl p-4 space-y-3">
            {dateScope === 'date' && (
              <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-100">
                <span className="text-xs font-bold text-slate-900">
                  Filter tanggal: {formatDateLongId(selectedDate)}
                </span>
                <button
                  type="button"
                  onClick={() => setDateScope('all')}
                  className="text-xs font-semibold text-sky-700 hover:underline cursor-pointer"
                >
                  Lihat Semua
                </button>
              </div>
            )}

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl w-full sm:w-auto">
                <button
                  type="button"
                  onClick={() => setQueueMode('pending')}
                  className={`flex-1 sm:flex-initial min-h-[38px] px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                    queueMode === 'pending'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Menunggu ({pendingList.length})
                </button>
                <button
                  type="button"
                  onClick={() => setQueueMode('processed')}
                  className={`flex-1 sm:flex-initial min-h-[38px] px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                    queueMode === 'processed'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Sudah Diproses ({processedList.length})
                </button>
              </div>

              <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl w-full sm:w-auto">
                {(
                  [
                    { value: 'semua', label: 'Semua' },
                    { value: 'kimia', label: 'Bahan Kimia' },
                    { value: 'sparepart', label: 'Sparepart' },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.value}
                    type="button"
                    onClick={() => setTypeFilter(tab.value)}
                    className={`flex-1 sm:flex-initial min-h-[38px] px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                      typeFilter === tab.value
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>
          </section>

          <section className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
            {displayedList.length === 0 ? (
              <div className="p-8 text-center">
                <p className="text-sm font-semibold text-slate-800">
                  {queueMode === 'pending'
                    ? 'Tidak ada MRO yang menunggu persetujuan'
                    : 'Belum ada riwayat keputusan'}
                </p>
              </div>
            ) : (
              <div className="divide-y divide-slate-200">
                {displayedList.map((mro) => (
                  <div
                    key={mro.id}
                    className="p-3.5 sm:px-5 sm:py-3.5 flex flex-col xl:flex-row xl:items-center justify-between gap-3 hover:bg-slate-50/60 transition-colors"
                  >
                    <div className="min-w-0 space-y-1 flex-1">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs">
                        <span className="font-mono font-bold text-slate-900 tabular-nums">
                          No. {mro.mroNumber}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono text-slate-600 tabular-nums">
                          {formatDateId(mro.requestedAt)} {formatTimeId(mro.requestedAt)}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-medium text-slate-700">
                          {mro.type === 'kimia' ? 'Kimia' : 'Sparepart'} ({mro.requesterName})
                        </span>
                        {queueMode === 'processed' && (
                          <>
                            <span aria-hidden="true">·</span>
                            <MroStatusLabel status={mro.status} />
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

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => onPrintMro(mro)}
                        className="min-h-[38px] px-3 py-1.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                      >
                        <FileText className="w-3.5 h-3.5" />
                        <span>Form MRO</span>
                      </button>

                      {mro.status === 'Menunggu Approval' && (
                        <button
                          type="button"
                          onClick={() => handleApprove(mro)}
                          className="min-h-[38px] px-3.5 py-1.5 text-xs font-semibold text-white bg-sky-700 hover:bg-sky-800 rounded-lg inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>Setujui</span>
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
