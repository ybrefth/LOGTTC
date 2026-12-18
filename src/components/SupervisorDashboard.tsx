import { useMemo, useState } from 'react';
import { Check, FileText, X } from 'lucide-react';
import { useMro } from '../context/MroContext';
import { MroDocument, MroType } from '../types/mro';
import { formatDateId, formatNumberId, formatTimeId } from '../utils/formatters';
import { MroStatusLabel } from './StatusText';

interface SupervisorDashboardProps {
  onPrintMro: (mro: MroDocument) => void;
  onNotify: (message: string, isError?: boolean) => void;
}

export function SupervisorDashboard({ onPrintMro, onNotify }: SupervisorDashboardProps) {
  const { mros, approveMro, rejectMro } = useMro();
  const [typeFilter, setTypeFilter] = useState<'semua' | MroType>('semua');
  const [queueMode, setQueueMode] = useState<'pending' | 'processed'>('pending');
  const [rejectTarget, setRejectTarget] = useState<MroDocument | null>(null);
  const [rejectNote, setRejectNote] = useState('');

  // Strict gate: MROs still in 'Diperiksa Logistik' MUST NOT appear in Plant Manager queue
  const pendingList = useMemo(() => {
    return mros
      .filter((m) => m.status === 'Menunggu Approval')
      .filter((m) => (typeFilter === 'semua' ? true : m.type === typeFilter))
      .sort((a, b) => new Date(b.requestedAt).getTime() - new Date(a.requestedAt).getTime());
  }, [mros, typeFilter]);

  const processedList = useMemo(() => {
    return mros
      .filter((m) => m.status === 'Disetujui Plant Manager' || m.status === 'Ditolak')
      .filter((m) => (typeFilter === 'semua' ? true : m.type === typeFilter))
      .sort((a, b) => new Date(b.requestedAt).getTime() - new Date(a.requestedAt).getTime());
  }, [mros, typeFilter]);

  const displayedList = queueMode === 'pending' ? pendingList : processedList;

  const handleApprove = (mro: MroDocument) => {
    const res = approveMro(mro.id);
    onNotify(res.message, !res.ok);
  };

  const handleConfirmReject = () => {
    if (!rejectTarget) return;
    const res = rejectMro(rejectTarget.id, rejectNote);
    if (!res.ok) {
      onNotify(res.message, true);
      return;
    }
    onNotify(res.message);
    setRejectTarget(null);
    setRejectNote('');
  };

  return (
    <div className="space-y-5">
      {/* Compact Header & Filters */}
      <section className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 space-y-4">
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
            Antrian menunggu: <strong className="text-amber-700">{pendingList.length}</strong>
          </span>
        </div>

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

      {/* Compact Row List */}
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
                className="p-3.5 sm:px-5 sm:py-3.5 flex flex-col lg:flex-row lg:items-center justify-between gap-3 hover:bg-slate-50/60 transition-colors"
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
                      {mro.type === 'kimia' ? 'Kimia' : 'Sparepart'} ({mro.requesterName} ·{' '}
                      {mro.requesterTitle})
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
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          setRejectTarget(mro);
                          setRejectNote('');
                        }}
                        className="min-h-[38px] px-3 py-1.5 text-xs font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-lg inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
                      >
                        <X className="w-3.5 h-3.5" />
                        <span>Tolak</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleApprove(mro)}
                        className="min-h-[38px] px-3.5 py-1.5 text-xs font-semibold text-white bg-sky-700 hover:bg-sky-800 rounded-lg inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>Setujui</span>
                      </button>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Reject Note Modal */}
      {rejectTarget && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="reject-modal-title"
        >
          <div className="w-full max-w-md bg-white rounded-t-3xl sm:rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-4">
            <div>
              <p className="text-xs font-mono font-semibold text-slate-500">
                No. MRO {rejectTarget.mroNumber}
              </p>
              <h3 id="reject-modal-title" className="text-base font-bold text-slate-900 mt-0.5">
                Tolak Pengajuan MRO
              </h3>
            </div>

            <div>
              <label
                htmlFor="reject-note-input"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Catatan Penolakan (Wajib)
              </label>
              <textarea
                id="reject-note-input"
                rows={3}
                value={rejectNote}
                onChange={(e) => setRejectNote(e.target.value)}
                placeholder="Alasan penolakan..."
                className="w-full px-3 py-2.5 text-sm bg-white border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-rose-600"
                autoFocus
              />
            </div>

            <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2">
              <button
                type="button"
                onClick={() => setRejectTarget(null)}
                className="min-h-[44px] px-4 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 rounded-xl cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleConfirmReject}
                className="min-h-[44px] px-5 py-2 text-xs font-semibold text-white bg-rose-700 hover:bg-rose-800 rounded-xl cursor-pointer"
              >
                Konfirmasi Tolak
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
