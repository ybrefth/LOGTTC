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

  // Standard MOYA Form shows 10 numbered rows (compact enough for 1 single A5 Portrait page)
  const minRows = Math.max(10, mro.items.length);
  const emptyRowCount = Math.max(0, minRows - mro.items.length);

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-start justify-center overflow-y-auto p-0 sm:p-6 print-only-container"
      role="dialog"
      aria-modal="true"
      aria-labelledby="mro-print-title"
    >
      <div className="w-full max-w-[600px] bg-white sm:rounded-2xl shadow-xl border border-slate-200 overflow-hidden my-0 sm:my-4 print-only-container">
        {/* Modal Toolbar (hidden on print) */}
        <div className="no-print sticky top-0 z-10 bg-slate-900 text-white px-4 sm:px-5 py-3 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[11px] text-slate-300">
              Pratinjau Cetak Pas 1 Lembar A5 (Portrait) · Standar MOYA
            </p>
            <h2 id="mro-print-title" className="text-sm font-bold font-mono truncate">
              No. MRO: {mro.mroNumber}
            </h2>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handlePrint}
              className="min-h-[38px] px-3.5 py-1.5 bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Printer className="w-4 h-4" />
              <span>Cetak Form MRO (A5)</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="min-h-[38px] min-w-[38px] px-2.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium rounded-lg flex items-center justify-center gap-1 transition-colors cursor-pointer"
              aria-label="Tutup pratinjau"
            >
              <X className="w-4 h-4" />
              <span className="hidden sm:inline">Tutup</span>
            </button>
          </div>
        </div>

        {/* Official MOYA Form Sheet sized to fit strictly on 1 A5 Portrait page */}
        <div className="p-4 sm:p-5 print:p-0 bg-white text-slate-900">
          <div className="print-a5-sheet border border-slate-200 sm:border-0 p-2 sm:p-0 space-y-2 print:space-y-1.5">
            {/* Top Kop: MOYA Logo + Title + Doc Control */}
            <div className="flex items-start justify-between gap-2">
              <div className="shrink-0">
                <img
                  src="/assets/aistudio/image_4dd83b29.png"
                  alt="MOYA Moya Indonesia Holdings Pte. Ltd."
                  className="h-8 print:h-7 w-auto object-contain"
                />
              </div>

              <div className="text-center flex-1 pt-0.5">
                <h1 className="text-xs sm:text-sm print:text-[11px] font-bold tracking-wide text-slate-900 leading-tight">
                  FORM MATERIAL REQUEST ORDER
                </h1>
              </div>

              <div className="text-[9px] print:text-[7.5px] text-slate-800 text-right shrink-0 leading-tight">
                <p className="font-medium">MIH/SCMA/FM-014 Rev00</p>
                <p>Tgl Berlaku : 09 Oktober 2025</p>
              </div>
            </div>

            {/* Header Info Block */}
            <div className="grid grid-cols-12 gap-x-3 gap-y-0.5 text-[10px] print:text-[8.5px] pt-0.5">
              {/* Left Info */}
              <div className="col-span-7 space-y-0.5">
                <div className="grid grid-cols-12 items-end gap-0.5">
                  <span className="col-span-4 text-slate-800">No MRO</span>
                  <span className="col-span-1 text-center">:</span>
                  <span className="col-span-7 font-mono font-bold text-slate-900 border-b border-slate-700 pb-0.5 leading-tight">
                    {mro.mroNumber}
                  </span>
                </div>
                <div className="grid grid-cols-12 items-end gap-0.5">
                  <span className="col-span-4 text-slate-800">Tgl Permintaan</span>
                  <span className="col-span-1 text-center">:</span>
                  <span className="col-span-7 font-mono text-slate-900 border-b border-slate-700 pb-0.5 tabular-nums leading-tight">
                    {formatDateNumericId(mro.requestedAt)} · {formatTimeId(mro.requestedAt)}
                  </span>
                </div>
                <div className="grid grid-cols-12 items-end gap-0.5">
                  <span className="col-span-4 text-slate-800">Judul Pekerjaan</span>
                  <span className="col-span-1 text-center">:</span>
                  <span className="col-span-7 font-semibold text-slate-900 border-b border-slate-700 pb-0.5 leading-tight truncate">
                    {mro.title}
                  </span>
                </div>
              </div>

              {/* Right Info */}
              <div className="col-span-5 space-y-0.5">
                <div className="grid grid-cols-12 items-end gap-0.5">
                  <span className="col-span-5 text-slate-800">Opco</span>
                  <span className="col-span-1 text-center">:</span>
                  <span className="col-span-6 font-semibold text-slate-900 border-b border-slate-700 pb-0.5 leading-tight truncate">
                    {mro.opco}
                  </span>
                </div>
                <div className="grid grid-cols-12 items-end gap-0.5">
                  <span className="col-span-5 text-slate-800">Departemen</span>
                  <span className="col-span-1 text-center">:</span>
                  <span className="col-span-6 font-semibold text-slate-900 border-b border-slate-700 pb-0.5 leading-tight">
                    {mro.department}
                  </span>
                </div>
                <div className="grid grid-cols-12 items-end gap-0.5">
                  <span className="col-span-5 text-slate-800">Cost Center</span>
                  <span className="col-span-1 text-center">:</span>
                  <span className="col-span-6 text-slate-900 border-b border-slate-700 pb-0.5 leading-tight">
                    {mro.costCenter || '-'}
                  </span>
                </div>
              </div>
            </div>

            {/* Compact 10-Row Grid Table sized for A5 Portrait */}
            <div className="pt-0.5">
              <table className="w-full text-left border-collapse text-[9.5px] print:text-[8px] border border-slate-900 table-fixed">
                <thead>
                  <tr className="bg-white border-b border-slate-900 text-slate-900 text-center">
                    <th className="py-1 px-1 font-bold border-r border-slate-900 w-6">
                      NO
                    </th>
                    <th className="py-1 px-1 font-bold border-r border-slate-900 w-20 print:w-[17%] leading-tight">
                      PRODUCT NO
                      <span className="block text-[7.5px] print:text-[6.5px] font-normal">
                        (Search Key)
                      </span>
                    </th>
                    <th className="py-1 px-1 font-bold border-r border-slate-900 w-[30%] leading-tight">
                      PRODUCT NAME
                      <span className="block text-[7.5px] print:text-[6.5px] font-normal">
                        (Material Description)
                      </span>
                    </th>
                    <th className="py-1 px-1 font-bold border-r border-slate-900 w-12 print:w-[10%] leading-tight">
                      SATUAN
                      <span className="block text-[7.5px] print:text-[6.5px] font-normal">
                        (UoM)
                      </span>
                    </th>
                    <th className="py-1 px-1 font-bold border-r border-slate-900 w-16 print:w-[14%] leading-tight">
                      JUMLAH
                      <span className="block text-[7.5px] print:text-[6.5px] font-normal">
                        (Qty)
                      </span>
                    </th>
                    <th className="py-1 px-1 font-bold">KETERANGAN</th>
                  </tr>
                </thead>
                <tbody>
                  {mro.items.map((item, idx) => (
                    <tr key={item.id} className="border-b border-slate-800 h-[22px] print:h-[19px]">
                      <td className="py-0.5 px-1 border-r border-slate-900 text-center font-mono tabular-nums">
                        {idx + 1}
                      </td>
                      <td className="py-0.5 px-1 border-r border-slate-900 font-mono text-slate-900 break-words">
                        {item.productCode || ''}
                      </td>
                      <td className="py-0.5 px-1 border-r border-slate-900 font-medium text-slate-900 break-words">
                        {item.productName}
                      </td>
                      <td className="py-0.5 px-1 border-r border-slate-900 text-center text-slate-900">
                        {item.unit}
                      </td>
                      <td className="py-0.5 px-1 border-r border-slate-900 text-right font-mono font-bold text-slate-900 tabular-nums">
                        {formatNumberId(item.quantity)}
                      </td>
                      <td className="py-0.5 px-1 text-slate-800 break-words leading-tight">
                        {item.note || ''}
                      </td>
                    </tr>
                  ))}

                  {Array.from({ length: emptyRowCount }).map((_, idx) => (
                    <tr
                      key={`empty-${idx}`}
                      className="border-b border-slate-800 h-[22px] print:h-[19px]"
                    >
                      <td className="py-0.5 px-1 border-r border-slate-900 text-center font-mono">
                        {mro.items.length + idx + 1}
                      </td>
                      <td className="py-0.5 px-1 border-r border-slate-900" />
                      <td className="py-0.5 px-1 border-r border-slate-900" />
                      <td className="py-0.5 px-1 border-r border-slate-900" />
                      <td className="py-0.5 px-1 border-r border-slate-900" />
                      <td className="py-0.5 px-1" />
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Bottom Signatures: Pemohon (Leader/SPV) & Menyetujui (Plant Manager) */}
            <div className="grid grid-cols-2 gap-4 pt-1.5 print:pt-1 text-[9.5px] print:text-[8.5px]">
              {/* PEMOHON */}
              <div className="text-center space-y-0.5">
                <p className="font-semibold text-slate-900">PEMOHON,</p>
                <div className="min-h-[34px] print:min-h-[26px] flex flex-col items-center justify-center">
                  <span className="border border-slate-700 px-1.5 py-0.5 font-mono text-[8px] font-semibold">
                    DIAJUKAN DIGITAL
                  </span>
                  <span className="font-mono text-[7.5px] text-slate-500 mt-0.5 tabular-nums">
                    {formatDateTimeId(mro.createdAt)}
                  </span>
                </div>
                <p className="text-slate-900 leading-tight">
                  Leader/SPV ({' '}
                  <span className="font-semibold">{mro.requesterName}</span> )
                </p>
                <p className="text-slate-800 font-mono text-[8.5px]">
                  Npp : {mro.requesterNpp}
                </p>
              </div>

              {/* MENYETUJUI */}
              <div className="text-center space-y-0.5">
                <p className="font-semibold text-slate-900">MENYETUJUI,</p>
                <div className="min-h-[34px] print:min-h-[26px] flex flex-col items-center justify-center">
                  {mro.approverAction ? (
                    <>
                      <span
                        className={`border px-1.5 py-0.5 font-mono text-[8px] font-semibold ${
                          mro.approverAction.decision === 'approved'
                            ? 'border-emerald-700 text-emerald-800'
                            : 'border-rose-700 text-rose-800'
                        }`}
                      >
                        {mro.approverAction.decision === 'approved'
                          ? 'DISETUJUI PLANT MANAGER'
                          : 'DITOLAK'}
                      </span>
                      <span className="font-mono text-[7.5px] text-slate-500 mt-0.5 tabular-nums">
                        {formatDateTimeId(mro.approverAction.at)}
                      </span>
                    </>
                  ) : (
                    <span className="border border-slate-400 px-1.5 py-0.5 font-mono text-[8px] font-semibold text-slate-700">
                      {mro.status === 'Diperiksa Logistik'
                        ? 'DIPERIKSA LOGISTIK'
                        : 'MENUNGGU PLANT MANAGER'}
                    </span>
                  )}
                </div>
                <p className="text-slate-900 leading-tight">
                  Plant Manager ({' '}
                  <span className="font-semibold">
                    {mro.approverAction?.name || '                    '}
                  </span>{' '}
                  )
                </p>
                <p className="text-slate-800 font-mono text-[8.5px]">
                  Npp : {mro.approverAction?.npp || '________'}
                </p>
              </div>
            </div>

            {/* Subtle Logistics & Control Footer */}
            <div className="pt-1 border-t border-slate-200 flex items-center justify-between text-[8px] print:text-[7px] text-slate-500">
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
