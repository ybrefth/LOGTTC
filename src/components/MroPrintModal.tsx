import { Check, Printer, X } from 'lucide-react';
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
  onApprove?: (mro: MroDocument) => void;
  onClose: () => void;
}

export function MroPrintModal({ mro, gsStatus, onApprove, onClose }: MroPrintModalProps) {
  if (!mro) return null;

  const handlePrint = () => {
    window.print();
  };

  // Standard MOYA Form shows 10 numbered rows (compact enough for 1 single A5 Portrait page)
  const minRows = Math.max(10, mro.items.length);
  const emptyRowCount = Math.max(0, minRows - mro.items.length);

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-start sm:items-center justify-center overflow-y-auto p-0 sm:p-3 print-only-container"
      role="dialog"
      aria-modal="true"
      aria-labelledby="mro-print-title"
    >
      <div className="w-full max-w-[780px] bg-white sm:rounded-2xl shadow-xl border border-slate-200 overflow-hidden my-0 print-only-container">
        {/* Modal Toolbar (hidden on print) */}
        <div className="no-print sticky top-0 z-10 bg-slate-900 text-white px-4 py-2 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="min-w-0">
            <h2 id="mro-print-title" className="text-sm font-bold font-mono whitespace-nowrap">
              No. MRO: {mro.mroNumber}
            </h2>
            <p className="text-[10.5px] text-slate-300 whitespace-nowrap">
              Pratinjau A5 Landscape (210 × 148 mm) · Standar MOYA
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0 flex-wrap sm:flex-nowrap">
            {onApprove && mro.status === 'Menunggu Approval' && (
              <button
                type="button"
                onClick={() => onApprove(mro)}
                className="min-h-[34px] px-3 py-1 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
              >
                <Check className="w-3.5 h-3.5" />
                <span>Setujui</span>
              </button>
            )}
            <button
              type="button"
              onClick={handlePrint}
              className="min-h-[34px] px-3 py-1 bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Cetak Form MRO (A5)</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="min-h-[34px] min-w-[34px] px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium rounded-lg flex items-center justify-center gap-1 transition-colors cursor-pointer whitespace-nowrap"
              aria-label="Tutup pratinjau"
            >
              <X className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Tutup</span>
            </button>
          </div>
        </div>

        {/* Neutral backdrop displaying compact A5 Landscape MOYA Form Sheet */}
        <div className="bg-slate-200/80 p-2 sm:p-3 overflow-x-auto print:overflow-visible print:p-0 print:bg-white text-slate-900">
          <div className="print-a5-sheet w-full min-w-[640px] max-w-[740px] mx-auto bg-white shadow-md border border-slate-300 px-5 py-3.5 sm:px-6 sm:py-4 space-y-2 print:shadow-none print:border-0 print:min-w-0 print:max-w-none print:p-0 print:space-y-1.5">
            {/* Top Kop: MOYA Logo + Title + Doc Control */}
            <div className="flex items-start justify-between gap-3">
              <div className="shrink-0">
                <img
                  src="/assets/aistudio/image_4dd83b29.png"
                  alt="MOYA Moya Indonesia Holdings Pte. Ltd."
                  className="h-8 sm:h-9 print:h-8 w-auto object-contain"
                />
              </div>

              <div className="text-center flex-1 pt-0.5">
                <h1 className="text-sm sm:text-base print:text-xs font-bold tracking-wide text-slate-900 leading-tight whitespace-nowrap">
                  FORM MATERIAL REQUEST ORDER
                </h1>
              </div>

              <div className="text-[9.5px] print:text-[7.5px] text-slate-800 text-right shrink-0 leading-tight whitespace-nowrap">
                <p className="font-medium">MIH/SCMA/FM-014 Rev00</p>
                <p>Tgl Berlaku : 09 Oktober 2025</p>
              </div>
            </div>

            {/* Header Info Block (Landscape 2-column) */}
            <div className="grid grid-cols-12 gap-x-6 print:gap-x-5 text-[11px] print:text-[8.5px] pt-0.5">
              {/* Left Info */}
              <div className="col-span-6 space-y-0.5">
                <div className="grid grid-cols-12 items-end gap-1">
                  <span className="col-span-4 text-slate-800 whitespace-nowrap">No MRO</span>
                  <span className="col-span-1 text-center">:</span>
                  <span className="col-span-7 font-mono font-bold text-slate-900 border-b border-slate-700 pb-0.5 leading-tight">
                    {mro.mroNumber}
                  </span>
                </div>
                <div className="grid grid-cols-12 items-end gap-1">
                  <span className="col-span-4 text-slate-800 whitespace-nowrap">Tgl Permintaan</span>
                  <span className="col-span-1 text-center">:</span>
                  <span className="col-span-7 font-mono text-slate-900 border-b border-slate-700 pb-0.5 tabular-nums leading-tight whitespace-nowrap">
                    {formatDateNumericId(mro.requestedAt)} · {formatTimeId(mro.requestedAt)}
                  </span>
                </div>
                <div className="grid grid-cols-12 items-end gap-1">
                  <span className="col-span-4 text-slate-800 whitespace-nowrap">Judul Pekerjaan</span>
                  <span className="col-span-1 text-center">:</span>
                  <span className="col-span-7 font-semibold text-slate-900 border-b border-slate-700 pb-0.5 leading-tight whitespace-nowrap">
                    {mro.title}
                  </span>
                </div>
              </div>

              {/* Right Info */}
              <div className="col-span-6 space-y-0.5">
                <div className="grid grid-cols-12 items-end gap-1">
                  <span className="col-span-4 text-slate-800 whitespace-nowrap">Opco</span>
                  <span className="col-span-1 text-center">:</span>
                  <span className="col-span-7 font-semibold text-slate-900 border-b border-slate-700 pb-0.5 leading-tight whitespace-nowrap">
                    {mro.opco}
                  </span>
                </div>
                <div className="grid grid-cols-12 items-end gap-1">
                  <span className="col-span-4 text-slate-800 whitespace-nowrap">Departemen</span>
                  <span className="col-span-1 text-center">:</span>
                  <span className="col-span-7 font-semibold text-slate-900 border-b border-slate-700 pb-0.5 leading-tight whitespace-nowrap">
                    {mro.department}
                  </span>
                </div>
                <div className="grid grid-cols-12 items-end gap-1">
                  <span className="col-span-4 text-slate-800 whitespace-nowrap">Cost Center</span>
                  <span className="col-span-1 text-center">:</span>
                  <span className="col-span-7 text-slate-900 border-b border-slate-700 pb-0.5 leading-tight">
                    {mro.costCenter || '-'}
                  </span>
                </div>
              </div>
            </div>

            {/* 10-Row Grid Table — all cell contents centered */}
            <div className="pt-0.5">
              <table className="w-full text-center border-collapse text-[11px] print:text-[8px] border border-slate-900 table-fixed">
                <thead>
                  <tr className="bg-white border-b border-slate-900 text-slate-900 text-center">
                    <th className="py-1 px-1 font-bold border-r border-slate-900 w-8 print:w-7 align-middle">
                      NO
                    </th>
                    <th className="py-1 px-1 font-bold border-r border-slate-900 w-[18%] leading-tight align-middle">
                      PRODUCT NO
                      <span className="block text-[9px] print:text-[6.5px] font-normal">
                        (Search Key)
                      </span>
                    </th>
                    <th className="py-1 px-1 font-bold border-r border-slate-900 w-[31%] leading-tight align-middle">
                      PRODUCT NAME
                      <span className="block text-[9px] print:text-[6.5px] font-normal">
                        (Material Description)
                      </span>
                    </th>
                    <th className="py-1 px-1 font-bold border-r border-slate-900 w-[10%] leading-tight align-middle">
                      SATUAN
                      <span className="block text-[9px] print:text-[6.5px] font-normal">
                        (UoM)
                      </span>
                    </th>
                    <th className="py-1 px-1 font-bold border-r border-slate-900 w-[13%] leading-tight align-middle">
                      JUMLAH
                      <span className="block text-[9px] print:text-[6.5px] font-normal">
                        (Qty)
                      </span>
                    </th>
                    <th className="py-1 px-1 font-bold align-middle">KETERANGAN</th>
                  </tr>
                </thead>
                <tbody>
                  {mro.items.map((item, idx) => (
                    <tr key={item.id} className="border-b border-slate-800 h-[24px] print:h-[18px]">
                      <td className="py-0.5 px-1 border-r border-slate-900 text-center align-middle font-mono tabular-nums">
                        {idx + 1}
                      </td>
                      <td className="py-0.5 px-1.5 print:px-1 border-r border-slate-900 text-center align-middle font-mono text-slate-900 break-words">
                        {item.productCode || ''}
                      </td>
                      <td className="py-0.5 px-1.5 print:px-1 border-r border-slate-900 text-center align-middle font-medium text-slate-900 break-words">
                        {item.productName}
                      </td>
                      <td className="py-0.5 px-1 border-r border-slate-900 text-center align-middle text-slate-900">
                        {item.unit}
                      </td>
                      <td className="py-0.5 px-1.5 print:px-1 border-r border-slate-900 text-center align-middle font-mono font-bold text-slate-900 tabular-nums">
                        {formatNumberId(item.quantity)}
                      </td>
                      <td className="py-0.5 px-1.5 print:px-1 text-center align-middle text-slate-800 break-words leading-tight">
                        {item.note || ''}
                      </td>
                    </tr>
                  ))}

                  {Array.from({ length: emptyRowCount }).map((_, idx) => (
                    <tr
                      key={`empty-${idx}`}
                      className="border-b border-slate-800 h-[24px] print:h-[18px]"
                    >
                      <td className="py-0.5 px-1 border-r border-slate-900 text-center align-middle font-mono">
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
            <div className="grid grid-cols-2 gap-6 pt-1 text-[11px] print:text-[8.5px]">
              {/* PEMOHON */}
              <div className="text-center space-y-0.5">
                <p className="font-semibold text-slate-900">PEMOHON,</p>
                <div className="min-h-[34px] print:min-h-[26px] flex flex-col items-center justify-center">
                  <span className="border border-slate-700 px-2 py-0.5 font-mono text-[8.5px] print:text-[7.5px] font-semibold">
                    DIAJUKAN DIGITAL
                  </span>
                  <span className="font-mono text-[8px] print:text-[7px] text-slate-500 mt-0.5 tabular-nums">
                    {formatDateTimeId(mro.createdAt)}
                  </span>
                </div>
                <p className="text-slate-900 leading-tight">
                  Leader/SPV ({' '}
                  <span className="font-semibold">{mro.requesterName}</span> )
                </p>
                <p className="text-slate-800 font-mono text-[9.5px] print:text-[8px]">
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
                        className={`border px-2 py-0.5 font-mono text-[8.5px] print:text-[7.5px] font-semibold ${
                          mro.approverAction.decision === 'approved'
                            ? 'border-emerald-700 text-emerald-800'
                            : 'border-rose-700 text-rose-800'
                        }`}
                      >
                        {mro.approverAction.decision === 'approved'
                          ? 'DISETUJUI PLANT MANAGER'
                          : 'DITOLAK'}
                      </span>
                      <span className="font-mono text-[8px] print:text-[7px] text-slate-500 mt-0.5 tabular-nums">
                        {formatDateTimeId(mro.approverAction.at)}
                      </span>
                    </>
                  ) : (
                    <span className="border border-slate-400 px-2 py-0.5 font-mono text-[8.5px] print:text-[7.5px] font-semibold text-slate-700">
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
                <p className="text-slate-800 font-mono text-[9.5px] print:text-[8px]">
                  Npp : {mro.approverAction?.npp || '________'}
                </p>
              </div>
            </div>

            {/* Subtle Logistics & Control Footer */}
            <div className="pt-1 border-t border-slate-200 flex items-center justify-between gap-2 text-[9px] print:text-[7px] text-slate-500">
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
