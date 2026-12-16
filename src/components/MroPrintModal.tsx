import { Printer, X } from 'lucide-react';
import { MroDocument } from '../types/mro';
import {
  formatDateNumericId,
  formatDateTimeId,
  formatNumberId,
  formatTimeId,
} from '../utils/formatters';

interface MroPrintModalProps {
  mro: MroDocument | null;
  gsStatus?: 'Belum Input GS' | 'Sudah Input GS';
  onClose: () => void;
}

export function MroPrintModal({ mro, gsStatus, onClose }: MroPrintModalProps) {
  if (!mro) return null;

  const handlePrint = () => {
    window.print();
  };

  // Standard MOYA Form shows 10 numbered rows (or more if items > 10)
  const minRows = Math.max(10, mro.items.length);
  const emptyRowCount = Math.max(0, minRows - mro.items.length);

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-start justify-center overflow-y-auto p-0 sm:p-6 print-only-container"
      role="dialog"
      aria-modal="true"
      aria-labelledby="mro-print-title"
    >
      <div className="w-full max-w-4xl bg-white sm:rounded-2xl shadow-xl border border-slate-200 overflow-hidden my-0 sm:my-4 print-only-container">
        {/* Modal Toolbar (hidden on print) */}
        <div className="no-print sticky top-0 z-10 bg-slate-900 text-white px-4 sm:px-6 py-3.5 flex items-center justify-between gap-4">
          <div className="min-w-0">
            <p className="text-xs text-slate-300">
              Pratinjau Cetak Ukuran A5 (Landscape) · Standar MOYA
            </p>
            <h2 id="mro-print-title" className="text-sm sm:text-base font-bold font-mono truncate">
              No. MRO: {mro.mroNumber}
            </h2>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handlePrint}
              className="min-h-[40px] px-4 py-2 bg-sky-600 hover:bg-sky-500 text-white text-xs sm:text-sm font-semibold rounded-lg flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Printer className="w-4 h-4" />
              <span>Cetak Form MRO (A5)</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="min-h-[40px] min-w-[40px] px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs sm:text-sm font-medium rounded-lg flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              aria-label="Tutup pratinjau"
            >
              <X className="w-4 h-4" />
              <span className="hidden sm:inline">Tutup</span>
            </button>
          </div>
        </div>

        {/* Official MOYA Form Sheet sized for A5 Landscape */}
        <div className="p-4 sm:p-6 print:p-0 bg-white text-slate-900">
          <div className="p-2 sm:p-3 print:p-0 space-y-2.5 print:space-y-2">
            {/* Top Kop: MOYA Logo + Title + Doc Control */}
            <div className="flex items-start justify-between gap-3">
              <div className="shrink-0">
                <img
                  src="/assets/aistudio/image_4dd83b29.png"
                  alt="MOYA Moya Indonesia Holdings Pte. Ltd."
                  className="h-9 sm:h-11 print:h-9 w-auto object-contain"
                />
              </div>

              <div className="text-center flex-1 pt-1">
                <h1 className="text-sm sm:text-base print:text-sm font-bold tracking-wide text-slate-900">
                  FORM MATERIAL REQUEST ORDER
                </h1>
              </div>

              <div className="text-[10px] print:text-[9px] text-slate-800 text-right shrink-0 leading-tight">
                <p className="font-medium">MIH/SCMA/FM-014 Rev00</p>
                <p>Tgl Berlaku : 09 Oktober 2025</p>
              </div>
            </div>

            {/* Header Info Block */}
            <div className="grid grid-cols-1 sm:grid-cols-12 print:grid-cols-12 gap-x-4 gap-y-1 text-[11px] print:text-[10px] pt-1">
              {/* Left Info */}
              <div className="sm:col-span-7 print:col-span-7 space-y-1">
                <div className="grid grid-cols-12 items-end gap-1">
                  <span className="col-span-4 text-slate-800">No MRO</span>
                  <span className="col-span-1 text-center">:</span>
                  <span className="col-span-7 font-mono font-bold text-slate-900 border-b border-slate-700 pb-0.5">
                    {mro.mroNumber}
                  </span>
                </div>
                <div className="grid grid-cols-12 items-end gap-1">
                  <span className="col-span-4 text-slate-800">Tanggal Permintaan</span>
                  <span className="col-span-1 text-center">:</span>
                  <span className="col-span-7 font-mono text-slate-900 border-b border-slate-700 pb-0.5 tabular-nums">
                    {formatDateNumericId(mro.requestedAt)} · {formatTimeId(mro.requestedAt)} WIB
                  </span>
                </div>
                <div className="grid grid-cols-12 items-end gap-1">
                  <span className="col-span-4 text-slate-800">Judul Pekerjaan</span>
                  <span className="col-span-1 text-center">:</span>
                  <span className="col-span-7 font-semibold text-slate-900 border-b border-slate-700 pb-0.5">
                    {mro.title}
                  </span>
                </div>
              </div>

              {/* Right Info */}
              <div className="sm:col-span-5 print:col-span-5 space-y-1">
                <div className="grid grid-cols-12 items-end gap-1">
                  <span className="col-span-4 text-slate-800">Opco</span>
                  <span className="col-span-1 text-center">:</span>
                  <span className="col-span-7 font-semibold text-slate-900 border-b border-slate-700 pb-0.5">
                    {mro.opco}
                  </span>
                </div>
                <div className="grid grid-cols-12 items-end gap-1">
                  <span className="col-span-4 text-slate-800">Departement</span>
                  <span className="col-span-1 text-center">:</span>
                  <span className="col-span-7 font-semibold text-slate-900 border-b border-slate-700 pb-0.5">
                    {mro.department}
                  </span>
                </div>
                <div className="grid grid-cols-12 items-end gap-1">
                  <span className="col-span-4 text-slate-800">Cost Center</span>
                  <span className="col-span-1 text-center">:</span>
                  <span className="col-span-7 text-slate-900 border-b border-slate-700 pb-0.5">
                    {mro.costCenter || '-'}
                  </span>
                </div>
              </div>
            </div>

            {/* 10-Row Grid Table */}
            <div className="overflow-x-auto pt-1">
              <table className="w-full text-left border-collapse text-[11px] print:text-[9.5px] border border-slate-900">
                <thead>
                  <tr className="bg-white border-b border-slate-900 text-slate-900 text-center">
                    <th className="py-1 px-1.5 font-bold border-r border-slate-900 w-7">
                      NO
                    </th>
                    <th className="py-1 px-2 font-bold border-r border-slate-900 w-36 print:w-28 leading-tight">
                      PRODUCT NUMBER
                      <span className="block text-[9px] print:text-[8px] font-normal">
                        (Search Key)
                      </span>
                    </th>
                    <th className="py-1 px-2 font-bold border-r border-slate-900 leading-tight">
                      PRODUCT NAME
                      <span className="block text-[9px] print:text-[8px] font-normal">
                        (Material Description)
                      </span>
                    </th>
                    <th className="py-1 px-1.5 font-bold border-r border-slate-900 w-16 leading-tight">
                      SATUAN
                      <span className="block text-[9px] print:text-[8px] font-normal">
                        (UoM)
                      </span>
                    </th>
                    <th className="py-1 px-2 font-bold border-r border-slate-900 w-28 print:w-24 leading-tight">
                      JUMLAH PERMINTAAN
                      <span className="block text-[9px] print:text-[8px] font-normal">
                        (Request Qty)
                      </span>
                    </th>
                    <th className="py-1 px-2 font-bold w-40 print:w-32">KETERANGAN</th>
                  </tr>
                </thead>
                <tbody>
                  {mro.items.map((item, idx) => (
                    <tr key={item.id} className="border-b border-slate-800 h-6 print:h-5">
                      <td className="py-0.5 px-1.5 border-r border-slate-900 text-center font-mono tabular-nums">
                        {idx + 1}
                      </td>
                      <td className="py-0.5 px-2 border-r border-slate-900 font-mono text-slate-900">
                        {item.productCode || '-'}
                      </td>
                      <td className="py-0.5 px-2 border-r border-slate-900 font-medium text-slate-900">
                        {item.productName}
                      </td>
                      <td className="py-0.5 px-1.5 border-r border-slate-900 text-center text-slate-900">
                        {item.unit}
                      </td>
                      <td className="py-0.5 px-2 border-r border-slate-900 text-right font-mono font-bold text-slate-900 tabular-nums">
                        {formatNumberId(item.quantity)}
                      </td>
                      <td className="py-0.5 px-2 text-slate-800">{item.note || ''}</td>
                    </tr>
                  ))}

                  {Array.from({ length: emptyRowCount }).map((_, idx) => (
                    <tr key={`empty-${idx}`} className="border-b border-slate-800 h-6 print:h-5">
                      <td className="py-0.5 px-1.5 border-r border-slate-900 text-center font-mono">
                        {mro.items.length + idx + 1}
                      </td>
                      <td className="py-0.5 px-2 border-r border-slate-900" />
                      <td className="py-0.5 px-2 border-r border-slate-900" />
                      <td className="py-0.5 px-1.5 border-r border-slate-900" />
                      <td className="py-0.5 px-2 border-r border-slate-900" />
                      <td className="py-0.5 px-2" />
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Bottom Signatures Matching Exact Attachment */}
            <div className="grid grid-cols-2 gap-6 pt-2 print:pt-1.5 text-[11px] print:text-[10px]">
              {/* PEMOHON */}
              <div className="text-center space-y-1">
                <p className="font-semibold text-slate-900">PEMOHON,</p>
                <div className="min-h-[42px] print:min-h-[34px] flex flex-col items-center justify-center">
                  <span className="border border-slate-700 px-2 py-0.5 font-mono text-[9.5px] font-semibold">
                    DIAJUKAN DIGITAL
                  </span>
                  <span className="font-mono text-[8.5px] text-slate-500 mt-0.5 tabular-nums">
                    {formatDateTimeId(mro.createdAt)}
                  </span>
                </div>
                <p className="text-slate-900">
                  Leader/Supervisor ({' '}
                  <span className="font-semibold">{mro.requesterName}</span> )
                </p>
                <p className="text-slate-800 font-mono text-[10px]">
                  Npp : {mro.requesterNpp}
                </p>
              </div>

              {/* MENYETUJUI */}
              <div className="text-center space-y-1">
                <p className="font-semibold text-slate-900">MENYETUJUI,</p>
                <div className="min-h-[42px] print:min-h-[34px] flex flex-col items-center justify-center">
                  {mro.approverAction ? (
                    <>
                      <span
                        className={`border px-2 py-0.5 font-mono text-[9.5px] font-semibold ${
                          mro.approverAction.decision === 'approved'
                            ? 'border-emerald-700 text-emerald-800'
                            : 'border-rose-700 text-rose-800'
                        }`}
                      >
                        {mro.approverAction.decision === 'approved'
                          ? 'DISETUJUI PLANT MANAGER'
                          : 'DITOLAK'}
                      </span>
                      <span className="font-mono text-[8.5px] text-slate-500 mt-0.5 tabular-nums">
                        {formatDateTimeId(mro.approverAction.at)}
                      </span>
                    </>
                  ) : (
                    <span className="border border-amber-600 px-2 py-0.5 font-mono text-[9.5px] font-semibold text-amber-800">
                      MENUNGGU PERSETUJUAN
                    </span>
                  )}
                </div>
                <p className="text-slate-900">
                  Manager ({' '}
                  <span className="font-semibold">
                    {mro.approverAction?.name || '                    '}
                  </span>{' '}
                  )
                </p>
                <p className="text-slate-800 font-mono text-[10px]">
                  Npp : {mro.approverAction?.npp || '________'}
                </p>
              </div>
            </div>

            {/* Subtle Logistics & Control Footer (hidden if unneeded, keeps A5 compact) */}
            <div className="pt-1 border-t border-slate-200 flex items-center justify-between text-[9px] text-slate-500">
              <span>
                {mro.type === 'kimia'
                  ? `Status GS Harian: ${gsStatus || 'Belum Input GS'}`
                  : `Logistik: Kartu Stok (${
                      mro.sparepartChecks?.stockCardUpdated ? 'Sudah' : 'Belum'
                    }) · GS (${mro.sparepartChecks?.gsCreated ? 'Sudah' : 'Belum'})`}
              </span>
              <span>Tidak ada barang keluar tanpa Nomor MRO</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
