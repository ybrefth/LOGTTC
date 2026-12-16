import React, { useState } from 'react';
import { Edit3, Plus, X } from 'lucide-react';
import { useMro } from '../context/MroContext';
import { ChemicalMaterial } from '../types/mro';
import { formatDateTimeId, formatNumberId } from '../utils/formatters';

interface ChemicalStockBoardProps {
  canEdit?: boolean;
  onNotify?: (message: string, isError?: boolean) => void;
}

export function ChemicalStockBoard({ canEdit = false, onNotify }: ChemicalStockBoardProps) {
  const { chemicals, chemicalLogs, updateChemicalStock } = useMro();
  const [modalTarget, setModalTarget] = useState<ChemicalMaterial | null>(null);
  const [mode, setMode] = useState<'masuk' | 'opname'>('masuk');
  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');
  const [showLogs, setShowLogs] = useState(false);

  const openUpdateModal = (chem: ChemicalMaterial, initialMode: 'masuk' | 'opname') => {
    setModalTarget(chem);
    setMode(initialMode);
    setAmount(initialMode === 'opname' ? String(chem.stock) : '');
    setNote('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!modalTarget) return;
    const val = Number(amount);
    const res = updateChemicalStock(modalTarget.id, mode, val, note);
    onNotify?.(res.message, !res.ok);
    if (res.ok) {
      setModalTarget(null);
    }
  };

  return (
    <div className="space-y-4">
      <section className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
        <div className="px-4 sm:px-5 py-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Papan Stok Bahan Kimia Gudang
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Pantau sisa stok bahan kimia secara langsung tanpa membuka Open Bravo. Stok otomatis berkurang saat MRO kimia dicatat.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowLogs((prev) => !prev)}
            className="min-h-[38px] px-3 py-1.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl cursor-pointer self-start sm:self-auto whitespace-nowrap"
          >
            {showLogs ? 'Tutup Riwayat Stok' : `Riwayat Mutasi (${chemicalLogs.length})`}
          </button>
        </div>

        {/* Desktop Table */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                <th className="py-3 px-4">Kode</th>
                <th className="py-3 px-4">Nama Bahan Kimia</th>
                <th className="py-3 px-4 text-right">Sisa Stok</th>
                <th className="py-3 px-4">Satuan</th>
                <th className="py-3 px-4 text-right">Batas Min.</th>
                <th className="py-3 px-4">Update Terakhir</th>
                {canEdit && <th className="py-3 px-4 text-right">Kelola Stok</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {chemicals.map((chem) => {
                const isLow = chem.stock <= chem.minStock;
                return (
                  <tr key={chem.id} className="hover:bg-slate-50">
                    <td className="py-3 px-4 font-mono font-semibold text-slate-700">
                      {chem.code}
                    </td>
                    <td className="py-3 px-4 font-bold text-slate-900">{chem.name}</td>
                    <td
                      className={`py-3 px-4 text-right font-mono font-bold tabular-nums ${
                        isLow ? 'text-amber-700' : 'text-slate-900'
                      }`}
                    >
                      {formatNumberId(chem.stock)}
                      {isLow && <span className="ml-1.5 text-xs font-medium">(Menipis)</span>}
                    </td>
                    <td className="py-3 px-4 text-slate-600">{chem.unit}</td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-500">
                      {formatNumberId(chem.minStock)}
                    </td>
                    <td className="py-3 px-4 font-mono text-xs text-slate-500 tabular-nums">
                      {formatDateTimeId(chem.updatedAt)}
                    </td>
                    {canEdit && (
                      <td className="py-3 px-4 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => openUpdateModal(chem, 'masuk')}
                            className="min-h-[34px] px-2.5 py-1 text-xs font-semibold text-white bg-sky-700 hover:bg-sky-800 rounded-lg inline-flex items-center gap-1 cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" />
                            <span>Stok Masuk</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => openUpdateModal(chem, 'opname')}
                            className="min-h-[34px] px-2.5 py-1 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg inline-flex items-center gap-1 cursor-pointer"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                            <span>Update Sisa</span>
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Mobile Grid */}
        <div className="md:hidden divide-y divide-slate-200">
          {chemicals.map((chem) => {
            const isLow = chem.stock <= chem.minStock;
            return (
              <div key={chem.id} className="p-4 space-y-2.5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="font-mono text-xs font-semibold text-slate-500">
                      {chem.code}
                    </span>
                    <h3 className="text-base font-bold text-slate-900">{chem.name}</h3>
                  </div>
                  <div className="text-right">
                    <p
                      className={`text-lg font-bold font-mono tabular-nums ${
                        isLow ? 'text-amber-700' : 'text-slate-900'
                      }`}
                    >
                      {formatNumberId(chem.stock)} {chem.unit}
                    </p>
                    <p className="text-[11px] text-slate-500">
                      Min: {formatNumberId(chem.minStock)} {chem.unit}
                      {isLow ? ' · Menipis' : ''}
                    </p>
                  </div>
                </div>

                {canEdit && (
                  <div className="flex items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => openUpdateModal(chem, 'masuk')}
                      className="flex-1 min-h-[40px] px-3 py-1.5 text-xs font-semibold text-white bg-sky-700 rounded-xl cursor-pointer"
                    >
                      + Stok Masuk
                    </button>
                    <button
                      type="button"
                      onClick={() => openUpdateModal(chem, 'opname')}
                      className="flex-1 min-h-[40px] px-3 py-1.5 text-xs font-semibold text-slate-700 bg-slate-100 rounded-xl cursor-pointer"
                    >
                      Update Sisa Stok
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {showLogs && (
        <section className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
          <div className="px-4 sm:px-5 py-3.5 border-b border-slate-200">
            <h3 className="text-sm font-bold text-slate-900">
              Riwayat Pergerakan Stok Bahan Kimia
            </h3>
          </div>
          {chemicalLogs.length === 0 ? (
            <div className="p-6 text-center text-xs text-slate-500">
              Belum ada mutasi stok bahan kimia.
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {chemicalLogs.slice(0, 25).map((log) => (
                <div
                  key={log.id}
                  className="px-4 sm:px-5 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 text-xs"
                >
                  <div>
                    <span className="font-mono text-slate-500 tabular-nums mr-2">
                      {formatDateTimeId(log.createdAt)}
                    </span>
                    <span className="font-bold text-slate-900">{log.chemicalName}</span>
                    {log.mroNumber && (
                      <span className="font-mono text-sky-700 ml-2">
                        MRO #{log.mroNumber}
                      </span>
                    )}
                    <p className="text-slate-600 mt-0.5">
                      {log.note} · Oleh {log.actorName}
                    </p>
                  </div>
                  <div className="font-mono tabular-nums text-left sm:text-right shrink-0">
                    <span
                      className={`font-bold ${
                        log.newStock >= log.previousStock
                          ? 'text-emerald-700'
                          : 'text-rose-700'
                      }`}
                    >
                      {formatNumberId(log.previousStock)} → {formatNumberId(log.newStock)}{' '}
                      {log.unit}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Modal Update Stock */}
      {modalTarget && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={handleSubmit}
            className="w-full max-w-md bg-white rounded-t-3xl sm:rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-mono text-slate-500">{modalTarget.code}</p>
                <h3 className="text-base font-bold text-slate-900">{modalTarget.name}</h3>
              </div>
              <button
                type="button"
                onClick={() => setModalTarget(null)}
                className="min-h-[40px] min-w-[40px] rounded-xl text-slate-500 hover:bg-slate-100 flex items-center justify-center cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-1.5 p-1 bg-slate-100 rounded-xl">
              <button
                type="button"
                onClick={() => {
                  setMode('masuk');
                  setAmount('');
                }}
                className={`min-h-[38px] text-xs font-semibold rounded-lg cursor-pointer ${
                  mode === 'masuk' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                }`}
              >
                Input Stok Masuk
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('opname');
                  setAmount(String(modalTarget.stock));
                }}
                className={`min-h-[38px] text-xs font-semibold rounded-lg cursor-pointer ${
                  mode === 'opname' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                }`}
              >
                Update Sisa Stok
              </button>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {mode === 'masuk'
                  ? `Jumlah Masuk (${modalTarget.unit})`
                  : `Sisa Stok Aktual (${modalTarget.unit})`}
              </label>
              <input
                type="number"
                step="any"
                min={mode === 'masuk' ? '0.01' : '0'}
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0"
                className="w-full min-h-[44px] px-3 py-2 text-sm font-mono tabular-nums bg-white border border-slate-300 rounded-xl"
                required
                autoFocus
              />
              <p className="text-xs text-slate-500 mt-1">
                Stok saat ini: {formatNumberId(modalTarget.stock)} {modalTarget.unit}
              </p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Catatan
              </label>
              <input
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder={
                  mode === 'masuk'
                    ? 'Contoh: Kedatangan PO vendor / surat jalan'
                    : 'Contoh: Stok opname fisik sore'
                }
                className="w-full min-h-[44px] px-3 py-2 text-sm bg-white border border-slate-300 rounded-xl"
              />
            </div>

            <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setModalTarget(null)}
                className="min-h-[44px] px-4 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 rounded-xl cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                className="min-h-[44px] px-5 py-2 text-xs font-semibold text-white bg-sky-700 hover:bg-sky-800 rounded-xl cursor-pointer"
              >
                Simpan Perubahan Stok
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
