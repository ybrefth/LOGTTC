import React, { useEffect, useState } from 'react';
import { AlertCircle, Check, Pencil, Plus, Search, Trash2, X } from 'lucide-react';
import { useMro } from '../context/MroContext';
import { MroDocument, MroLineItem, SparepartMasterItem } from '../types/mro';
import { formatNumberId, toLocalDateTimeInputValue } from '../utils/formatters';

interface MroFormModalProps {
  isOpen: boolean;
  editingMro?: MroDocument | null;
  onClose: () => void;
  onSuccess: (message: string) => void;
}

interface ChemicalDraftRow {
  key: string;
  chemicalCode: string;
  quantity: string;
  note: string;
}

interface SparepartDraftRow {
  key: string;
  productName: string;
  productCode: string;
  quantity: string;
  unit: string;
  note: string;
}

const COMMON_UNITS = ['pcs', 'unit', 'meter', 'kg', 'set', 'buah', 'box', 'liter'];

const isSpareRowFilled = (row: SparepartDraftRow) =>
  row.productName.trim().length > 0 && Number(row.quantity) > 0;

export function MroFormModal({
  isOpen,
  editingMro = null,
  onClose,
  onSuccess,
}: MroFormModalProps) {
  const { currentUser, chemicals, sparepartMaster, createMro, reviseMro } = useMro();

  const isRevision = Boolean(editingMro);
  const effectiveType = editingMro
    ? editingMro.type
    : currentUser?.role === 'operator'
    ? 'kimia'
    : 'sparepart';

  const isChemical = effectiveType === 'kimia';
  const lockedTitle = isChemical
    ? 'Pengambilan Bahan Kimia'
    : 'Pengambilan Material Gudang';

  const [requestedAt, setRequestedAt] = useState(() => toLocalDateTimeInputValue(new Date()));
  const [revisionReason, setRevisionReason] = useState('');
  const [error, setError] = useState('');
  const [activeAutocomplete, setActiveAutocomplete] = useState<{
    key: string;
    field: 'name' | 'code';
  } | null>(null);
  const [activeSpareKey, setActiveSpareKey] = useState<string | null>('s-1');
  const [compactDesktop, setCompactDesktop] = useState(false);

  const [chemRows, setChemRows] = useState<ChemicalDraftRow[]>([
    { key: 'c-1', chemicalCode: '', quantity: '', note: '' },
  ]);

  const [spareRows, setSpareRows] = useState<SparepartDraftRow[]>([
    { key: 's-1', productName: '', productCode: '', quantity: '', unit: 'pcs', note: '' },
  ]);

  useEffect(() => {
    if (!isOpen) return;
    setError('');
    setActiveAutocomplete(null);
    setCompactDesktop(false);

    if (editingMro) {
      setRequestedAt(toLocalDateTimeInputValue(new Date(editingMro.requestedAt)));
      setRevisionReason('');
      if (editingMro.type === 'kimia') {
        setChemRows(
          editingMro.items.map((it, idx) => ({
            key: `c-edit-${idx}-${Date.now()}`,
            chemicalCode: it.productCode,
            quantity: String(it.quantity),
            note: it.note,
          }))
        );
      } else {
        const mapped = editingMro.items.map((it, idx) => ({
          key: `s-edit-${idx}-${Date.now()}`,
          productName: it.productName,
          productCode: it.productCode,
          quantity: String(it.quantity),
          unit: it.unit,
          note: it.note,
        }));
        setSpareRows(mapped);
        setActiveSpareKey(mapped.length === 1 ? mapped[0].key : null);
      }
    } else {
      const initialKey = `s-${Date.now()}`;
      setRequestedAt(toLocalDateTimeInputValue(new Date()));
      setRevisionReason('');
      setChemRows([{ key: `c-${Date.now()}`, chemicalCode: '', quantity: '', note: '' }]);
      setSpareRows([
        {
          key: initialKey,
          productName: '',
          productCode: '',
          quantity: '',
          unit: 'pcs',
          note: '',
        },
      ]);
      setActiveSpareKey(initialKey);
    }
  }, [isOpen, editingMro, currentUser?.role]);

  if (!isOpen || !currentUser) return null;

  const handleAddChemRow = () => {
    setChemRows((prev) => [
      ...prev,
      { key: `c-${Date.now()}-${prev.length}`, chemicalCode: '', quantity: '', note: '' },
    ]);
  };

  const handleAddSpareRow = () => {
    const newKey = `s-${Date.now()}-${spareRows.length}`;
    setSpareRows((prev) => [
      ...prev,
      {
        key: newKey,
        productName: '',
        productCode: '',
        quantity: '',
        unit: 'pcs',
        note: '',
      },
    ]);
    setActiveSpareKey(newKey);
  };

  const handleDeleteSpareRow = (rowKey: string) => {
    setSpareRows((prev) => {
      const next = prev.filter((r) => r.key !== rowKey);
      if (activeSpareKey === rowKey) {
        setActiveSpareKey(next[0]?.key ?? null);
      }
      return next;
    });
  };

  const getSparepartSuggestions = (
    row: SparepartDraftRow,
    field: 'name' | 'code'
  ) => {
    const primary = field === 'code' ? row.productCode : row.productName;
    const secondary = field === 'code' ? row.productName : row.productCode;
    const q = (primary || secondary).trim().toLowerCase();
    if (!q) return sparepartMaster.slice(0, 6);
    return sparepartMaster
      .filter(
        (sp) =>
          sp.name.toLowerCase().includes(q) || sp.kodeOb.toLowerCase().includes(q)
      )
      .slice(0, 8);
  };

  const handlePickSuggestion = (rowKey: string, sp: SparepartMasterItem) => {
    setSpareRows((prev) =>
      prev.map((r) =>
        r.key === rowKey
          ? {
              ...r,
              productName: sp.name,
              productCode: sp.kodeOb,
              unit: sp.unit,
            }
          : r
      )
    );
    setActiveAutocomplete(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const parsedItems: Omit<MroLineItem, 'id'>[] = [];

    if (isChemical) {
      for (const row of chemRows) {
        const mat = chemicals.find((c) => c.code === row.chemicalCode);
        if (!mat) {
          setError('Pilih bahan kimia pada semua baris item.');
          return;
        }
        const qty = Number(row.quantity);
        if (!Number.isFinite(qty) || qty <= 0) {
          setError(`Jumlah untuk ${mat.name} harus lebih dari 0.`);
          return;
        }
        parsedItems.push({
          productCode: mat.code,
          productName: mat.name,
          unit: mat.unit,
          quantity: qty,
          note: row.note.trim(),
        });
      }
    } else {
      for (let i = 0; i < spareRows.length; i++) {
        const row = spareRows[i];
        const name = row.productName.trim();
        const unit = row.unit.trim() || 'pcs';
        if (!name) {
          setActiveSpareKey(row.key);
          setError(`Nama barang pada baris #${i + 1} wajib diisi.`);
          return;
        }
        const qty = Number(row.quantity);
        if (!Number.isFinite(qty) || qty <= 0) {
          setActiveSpareKey(row.key);
          setError(`Jumlah untuk "${name}" harus lebih dari 0.`);
          return;
        }
        parsedItems.push({
          productCode: row.productCode.trim(),
          productName: name,
          unit,
          quantity: qty,
          note: row.note.trim(),
        });
      }
    }

    const res = editingMro
      ? reviseMro({
          mroId: editingMro.id,
          requestedAt,
          items: parsedItems,
          reason: revisionReason,
        })
      : createMro({
          requestedAt,
          items: parsedItems,
        });

    if (!res.ok) {
      setError(res.message);
      return;
    }

    onSuccess(res.message);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="create-mro-title"
    >
      <div
        className={`w-full ${
          isChemical ? 'max-w-2xl' : 'max-w-4xl'
        } bg-white rounded-t-3xl sm:rounded-2xl shadow-xl border border-slate-200 max-h-[92vh] flex flex-col overflow-hidden`}
      >
        <div className="sm:hidden pt-2 pb-0.5 flex justify-center">
          <div className="w-10 h-1.5 rounded-full bg-slate-300" />
        </div>

        {/* Header */}
        <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between gap-3">
          <div>
            <h2 id="create-mro-title" className="text-base sm:text-lg font-bold text-slate-900">
              {isRevision
                ? `Revisi MRO #${editingMro?.mroNumber}`
                : isChemical
                ? 'Buat MRO Bahan Kimia'
                : 'Buat MRO Sparepart'}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Pemohon: {editingMro ? editingMro.requesterName : currentUser.name} ·{' '}
              {editingMro ? editingMro.requesterTitle : currentUser.title}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] min-w-[44px] rounded-xl text-slate-500 hover:text-slate-900 hover:bg-slate-100 flex items-center justify-center cursor-pointer"
            aria-label="Tutup formulir"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
          {editingMro?.revisionNote && (
            <div className="p-3.5 rounded-xl bg-orange-50 border border-orange-200 text-xs text-orange-900">
              <span className="font-bold">Catatan Perlu Revisi dari Logistik: </span>
              <span>{editingMro.revisionNote}</span>
            </div>
          )}

          {/* Judul Pekerjaan Otomatis + Tanggal & Jam */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex flex-col justify-center">
              <span className="text-[11px] font-medium text-slate-500">
                Judul Pekerjaan (Otomatis)
              </span>
              <span className="text-sm font-bold text-slate-900 mt-0.5">{lockedTitle}</span>
            </div>

            <div>
              <label
                htmlFor="mro-requested-at"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Tanggal &amp; Jam Permintaan
              </label>
              <input
                id="mro-requested-at"
                type="datetime-local"
                value={requestedAt}
                onChange={(e) => setRequestedAt(e.target.value)}
                className="w-full min-h-[44px] px-3 py-2 text-sm font-mono bg-white border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-600"
                required
              />
            </div>
          </div>

          {isRevision && (
            <div className="p-3.5 rounded-xl bg-sky-50/60 border border-sky-200">
              <label
                htmlFor="mro-revision-reason"
                className="block text-xs font-semibold text-slate-800 mb-1.5"
              >
                Catatan / Alasan Revisi (Wajib)
              </label>
              <input
                id="mro-revision-reason"
                type="text"
                value={revisionReason}
                onChange={(e) => setRevisionReason(e.target.value)}
                placeholder="Contoh: Koreksi jumlah PAC dari 150 kg menjadi 125 kg"
                className="w-full min-h-[42px] px-3 py-2 text-sm bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-600"
                required
              />
            </div>
          )}

          {/* Item Rows */}
          <div className={`space-y-2.5 ${activeAutocomplete && !isChemical ? 'pb-40' : ''}`}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold text-slate-700">
                {isChemical
                  ? `Daftar Bahan Kimia (${chemRows.length} item)`
                  : `Daftar Barang / Sparepart (${spareRows.length} item dalam 1 No. MRO)`}
              </span>
              <div className="flex items-center gap-2">
                {!isChemical && spareRows.length > 1 && (
                  <button
                    type="button"
                    onClick={() => setCompactDesktop((v) => !v)}
                    className="hidden md:inline-flex min-h-[34px] px-2.5 py-1 text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg cursor-pointer"
                  >
                    {compactDesktop ? 'Buka Semua Baris' : 'Ringkas Baris Terisi'}
                  </button>
                )}
                <button
                  type="button"
                  onClick={isChemical ? handleAddChemRow : handleAddSpareRow}
                  className="min-h-[36px] px-3 py-1.5 text-xs font-semibold text-sky-700 bg-sky-50 hover:bg-sky-100 rounded-lg flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  <Plus className="w-4 h-4" />
                  <span>Tambah Baris</span>
                </button>
              </div>
            </div>

            {isChemical ? (
              chemRows.map((row, idx) => {
                const mat = chemicals.find((c) => c.code === row.chemicalCode);
                return (
                  <div
                    key={row.key}
                    className="p-3 rounded-xl border border-slate-200 bg-slate-50/70 space-y-2.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-slate-700">
                        Bahan Kimia #{idx + 1}
                      </span>
                      {chemRows.length > 1 && (
                        <button
                          type="button"
                          onClick={() =>
                            setChemRows((prev) => prev.filter((r) => r.key !== row.key))
                          }
                          className="min-h-[30px] px-2 text-xs font-medium text-rose-700 hover:bg-rose-50 rounded-lg inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Hapus</span>
                        </button>
                      )}
                    </div>

                    <div>
                      <label className="block text-xs text-slate-600 mb-1">
                        Pilih Bahan Kimia
                      </label>
                      <select
                        value={row.chemicalCode}
                        onChange={(e) =>
                          setChemRows((prev) =>
                            prev.map((r) =>
                              r.key === row.key ? { ...r, chemicalCode: e.target.value } : r
                            )
                          )
                        }
                        className="w-full min-h-[42px] px-3 py-2 text-sm bg-white border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-600"
                        required
                      >
                        <option value="">-- Pilih Bahan Kimia --</option>
                        {chemicals.map((c) => (
                          <option key={c.id} value={c.code}>
                            {c.code} — {c.name} (Sisa stok: {formatNumberId(c.stock)} {c.unit})
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                      <div>
                        <label className="block text-xs text-slate-600 mb-1">
                          Jumlah ({mat ? mat.unit : 'kg'})
                        </label>
                        <input
                          type="number"
                          step="any"
                          min="0.01"
                          value={row.quantity}
                          onChange={(e) =>
                            setChemRows((prev) =>
                              prev.map((r) =>
                                r.key === row.key ? { ...r, quantity: e.target.value } : r
                              )
                            )
                          }
                          placeholder="0"
                          className="w-full min-h-[42px] px-3 py-2 text-sm font-mono tabular-nums bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-600"
                          required
                        />
                      </div>

                      <div className="sm:col-span-2">
                        <label className="block text-xs text-slate-600 mb-1">
                          Jam / Keterangan Pemakaian
                        </label>
                        <input
                          type="text"
                          value={row.note}
                          onChange={(e) =>
                            setChemRows((prev) =>
                              prev.map((r) =>
                                r.key === row.key ? { ...r, note: e.target.value } : r
                              )
                            )
                          }
                          placeholder="Contoh: Jam 22:58 — Change over Cl2 / standby"
                          className="w-full min-h-[42px] px-3 py-2 text-sm bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-600"
                        />
                      </div>
                    </div>
                  </div>
                );
              })
            ) : (
              <>
                <datalist id="sparepart-units">
                  {COMMON_UNITS.map((u) => (
                    <option key={u} value={u} />
                  ))}
                </datalist>

                {/* Desktop / Tablet: Compact Single-Row Input Table */}
                <div className="hidden md:block border border-slate-200 rounded-xl bg-white overflow-visible">
                  <table className="w-full border-collapse text-left">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold text-slate-600 uppercase tracking-wide">
                        <th className="py-2 px-2 w-9 text-center">No</th>
                        <th className="py-2 px-1.5 w-[28%]">Cari / Nama Barang</th>
                        <th className="py-2 px-1.5 w-[15%]">Kode OB</th>
                        <th className="py-2 px-1.5 w-[10%] text-right">Jumlah</th>
                        <th className="py-2 px-1.5 w-[11%]">Satuan</th>
                        <th className="py-2 px-1.5 w-[26%]">Keterangan</th>
                        <th className="py-2 px-2 w-12 text-center">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {spareRows.map((row, idx) => {
                        const filled = isSpareRowFilled(row);
                        const isCollapsed =
                          compactDesktop && filled && activeSpareKey !== row.key;
                        const isNameAC =
                          activeAutocomplete?.key === row.key &&
                          activeAutocomplete.field === 'name';
                        const isCodeAC =
                          activeAutocomplete?.key === row.key &&
                          activeAutocomplete.field === 'code';
                        const suggestions = getSparepartSuggestions(
                          row,
                          activeAutocomplete?.field || 'name'
                        );

                        if (isCollapsed) {
                          return (
                            <tr
                              key={row.key}
                              onClick={() => setActiveSpareKey(row.key)}
                              className="bg-slate-50/50 hover:bg-sky-50/60 transition-colors cursor-pointer"
                            >
                              <td colSpan={7} className="py-2 px-3">
                                <div className="flex items-center justify-between gap-3">
                                  <div className="min-w-0 flex items-center gap-2 text-xs text-slate-800">
                                    <span className="font-mono font-semibold text-slate-500 shrink-0">
                                      #{idx + 1}
                                    </span>
                                    <span className="text-slate-300">·</span>
                                    <span className="font-semibold text-slate-900 truncate">
                                      {row.productName}
                                    </span>
                                    {row.productCode && (
                                      <span className="font-mono text-sky-700 shrink-0">
                                        ({row.productCode})
                                      </span>
                                    )}
                                    <span className="text-slate-300">·</span>
                                    <span className="font-mono font-semibold tabular-nums shrink-0">
                                      {row.quantity} {row.unit || 'pcs'}
                                    </span>
                                    {row.note && (
                                      <>
                                        <span className="text-slate-300">·</span>
                                        <span className="text-slate-500 truncate">
                                          {row.note}
                                        </span>
                                      </>
                                    )}
                                  </div>
                                  <div className="flex items-center gap-1.5 shrink-0">
                                    <button
                                      type="button"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        setActiveSpareKey(row.key);
                                      }}
                                      className="px-2 py-1 text-xs font-semibold text-sky-700 hover:bg-sky-100 rounded-md inline-flex items-center gap-1 cursor-pointer"
                                    >
                                      <Pencil className="w-3 h-3" />
                                      <span>Edit</span>
                                    </button>
                                    {spareRows.length > 1 && (
                                      <button
                                        type="button"
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          handleDeleteSpareRow(row.key);
                                        }}
                                        className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-md cursor-pointer"
                                        aria-label={`Hapus baris ${idx + 1}`}
                                      >
                                        <Trash2 className="w-3.5 h-3.5" />
                                      </button>
                                    )}
                                  </div>
                                </div>
                              </td>
                            </tr>
                          );
                        }

                        return (
                          <tr key={row.key} className="align-middle hover:bg-slate-50/40">
                            <td className="py-1.5 px-2 text-center text-xs font-mono font-semibold text-slate-500 tabular-nums">
                              {idx + 1}
                            </td>

                            <td className="py-1.5 px-1.5 relative">
                              <div className="relative">
                                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                                <input
                                  type="text"
                                  value={row.productName}
                                  onFocus={() => {
                                    setActiveSpareKey(row.key);
                                    setActiveAutocomplete({ key: row.key, field: 'name' });
                                  }}
                                  onBlur={() =>
                                    setActiveAutocomplete((curr) =>
                                      curr?.key === row.key && curr.field === 'name'
                                        ? null
                                        : curr
                                    )
                                  }
                                  onKeyDown={(e) => {
                                    if (e.key === 'Escape') setActiveAutocomplete(null);
                                  }}
                                  onChange={(e) => {
                                    setActiveAutocomplete({ key: row.key, field: 'name' });
                                    setSpareRows((prev) =>
                                      prev.map((r) =>
                                        r.key === row.key
                                          ? { ...r, productName: e.target.value }
                                          : r
                                      )
                                    );
                                  }}
                                  placeholder="Nama / cari barang..."
                                  className="w-full h-9 pl-7 pr-2 text-xs bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-600"
                                />
                              </div>

                              {(isNameAC || isCodeAC) && suggestions.length > 0 && (
                                <div className="absolute z-30 left-0 w-80 mt-1 bg-white border border-slate-300 rounded-xl shadow-lg max-h-52 overflow-y-auto divide-y divide-slate-100">
                                  <div className="px-2.5 py-1 bg-slate-50 text-[10px] font-medium text-slate-500">
                                    Pilih Master Kode OB (atau lanjut ketik manual)
                                  </div>
                                  {suggestions.map((sp) => (
                                    <button
                                      key={sp.id}
                                      type="button"
                                      onMouseDown={(e) => {
                                        e.preventDefault();
                                        handlePickSuggestion(row.key, sp);
                                      }}
                                      className="w-full text-left px-2.5 py-1.5 hover:bg-sky-50 transition-colors flex items-center justify-between gap-2 cursor-pointer"
                                    >
                                      <div className="min-w-0">
                                        <p className="text-xs font-semibold text-slate-900 truncate">
                                          {sp.name}
                                        </p>
                                        <p className="text-[11px] font-mono text-sky-700">
                                          {sp.kodeOb}
                                        </p>
                                      </div>
                                      <span className="text-[11px] text-slate-500 shrink-0">
                                        {sp.unit}
                                      </span>
                                    </button>
                                  ))}
                                </div>
                              )}
                            </td>

                            <td className="py-1.5 px-1.5">
                              <input
                                type="text"
                                value={row.productCode}
                                onFocus={() => {
                                  setActiveSpareKey(row.key);
                                  setActiveAutocomplete({ key: row.key, field: 'code' });
                                }}
                                onBlur={() =>
                                  setActiveAutocomplete((curr) =>
                                    curr?.key === row.key && curr.field === 'code'
                                      ? null
                                      : curr
                                  )
                                }
                                onKeyDown={(e) => {
                                  if (e.key === 'Escape') setActiveAutocomplete(null);
                                }}
                                onChange={(e) => {
                                  setActiveAutocomplete({ key: row.key, field: 'code' });
                                  setSpareRows((prev) =>
                                    prev.map((r) =>
                                      r.key === row.key
                                        ? { ...r, productCode: e.target.value }
                                        : r
                                    )
                                  );
                                }}
                                placeholder="OB-10280"
                                className="w-full h-9 px-2 text-xs font-mono bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-600"
                              />
                            </td>

                            <td className="py-1.5 px-1.5">
                              <input
                                type="number"
                                step="any"
                                min="0.01"
                                value={row.quantity}
                                onFocus={() => setActiveSpareKey(row.key)}
                                onChange={(e) =>
                                  setSpareRows((prev) =>
                                    prev.map((r) =>
                                      r.key === row.key
                                        ? { ...r, quantity: e.target.value }
                                        : r
                                    )
                                  )
                                }
                                placeholder="0"
                                className="w-full h-9 px-2 text-xs font-mono tabular-nums text-right bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-600"
                              />
                            </td>

                            <td className="py-1.5 px-1.5">
                              <input
                                type="text"
                                list="sparepart-units"
                                value={row.unit}
                                onFocus={() => setActiveSpareKey(row.key)}
                                onChange={(e) =>
                                  setSpareRows((prev) =>
                                    prev.map((r) =>
                                      r.key === row.key ? { ...r, unit: e.target.value } : r
                                    )
                                  )
                                }
                                placeholder="pcs"
                                className="w-full h-9 px-2 text-xs bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-600"
                              />
                            </td>

                            <td className="py-1.5 px-1.5">
                              <input
                                type="text"
                                value={row.note}
                                onFocus={() => setActiveSpareKey(row.key)}
                                onChange={(e) =>
                                  setSpareRows((prev) =>
                                    prev.map((r) =>
                                      r.key === row.key ? { ...r, note: e.target.value } : r
                                    )
                                  )
                                }
                                placeholder="No. LK / keperluan"
                                className="w-full h-9 px-2 text-xs bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-600"
                              />
                            </td>

                            <td className="py-1.5 px-2 text-center">
                              {spareRows.length > 1 ? (
                                <button
                                  type="button"
                                  onClick={() => handleDeleteSpareRow(row.key)}
                                  className="h-8 w-8 inline-flex items-center justify-center text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer"
                                  aria-label={`Hapus baris ${idx + 1}`}
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              ) : (
                                <span className="text-xs text-slate-300">—</span>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                {/* Mobile (HP): Flat Compact Rows (1-line summary when inactive & filled, max 2-line input when active) */}
                <div className="md:hidden border border-slate-200 rounded-xl bg-white divide-y divide-slate-200">
                  {spareRows.map((row, idx) => {
                    const filled = isSpareRowFilled(row);
                    const isOpen = !filled || activeSpareKey === row.key;
                    const showAC = activeAutocomplete?.key === row.key;
                    const suggestions = getSparepartSuggestions(
                      row,
                      activeAutocomplete?.field || 'name'
                    );

                    if (!isOpen) {
                      return (
                        <div
                          key={row.key}
                          onClick={() => setActiveSpareKey(row.key)}
                          className="px-2.5 py-2 min-h-[42px] flex items-center justify-between gap-2 bg-slate-50/50 active:bg-sky-50/60 cursor-pointer"
                        >
                          <div className="min-w-0 flex-1 flex items-center gap-1.5 text-xs text-slate-800">
                            <span className="font-mono font-semibold text-slate-500 shrink-0">
                              #{idx + 1}
                            </span>
                            <span className="text-slate-300 shrink-0">·</span>
                            <span className="font-semibold text-slate-900 truncate">
                              {row.productName}
                            </span>
                            {row.productCode && (
                              <span className="font-mono text-sky-700 shrink-0">
                                ({row.productCode})
                              </span>
                            )}
                            <span className="text-slate-300 shrink-0">·</span>
                            <span className="font-mono font-semibold tabular-nums shrink-0">
                              {row.quantity} {row.unit || 'pcs'}
                            </span>
                          </div>
                          <div className="flex items-center gap-0.5 shrink-0">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setActiveSpareKey(row.key);
                              }}
                              className="px-2 py-1 text-[11px] font-semibold text-sky-700 hover:bg-sky-50 rounded cursor-pointer"
                            >
                              Edit
                            </button>
                            {spareRows.length > 1 && (
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleDeleteSpareRow(row.key);
                                }}
                                className="p-1.5 text-rose-600 hover:bg-rose-50 rounded cursor-pointer"
                                aria-label={`Hapus baris ${idx + 1}`}
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    }

                    return (
                      <div key={row.key} className="p-2 space-y-1.5 bg-white">
                        {/* Line 1: #No + Cari/Nama Barang + Kode OB */}
                        <div className="flex items-center gap-1.5 relative">
                          <span className="w-6 text-center text-[11px] font-mono font-bold text-slate-500 shrink-0">
                            #{idx + 1}
                          </span>
                          <div className="relative flex-1 min-w-0">
                            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2 top-1/2 -translate-y-1/2 pointer-events-none" />
                            <input
                              type="text"
                              value={row.productName}
                              onFocus={() =>
                                setActiveAutocomplete({ key: row.key, field: 'name' })
                              }
                              onBlur={() =>
                                setActiveAutocomplete((curr) =>
                                  curr?.key === row.key && curr.field === 'name'
                                    ? null
                                    : curr
                                )
                              }
                              onChange={(e) => {
                                setActiveAutocomplete({ key: row.key, field: 'name' });
                                setSpareRows((prev) =>
                                  prev.map((r) =>
                                    r.key === row.key
                                      ? { ...r, productName: e.target.value }
                                      : r
                                  )
                                );
                              }}
                              placeholder="Cari / nama barang..."
                              className="w-full h-9 pl-7 pr-2 text-xs bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-600"
                            />
                          </div>
                          <input
                            type="text"
                            value={row.productCode}
                            onFocus={() =>
                              setActiveAutocomplete({ key: row.key, field: 'code' })
                            }
                            onBlur={() =>
                              setActiveAutocomplete((curr) =>
                                curr?.key === row.key && curr.field === 'code'
                                  ? null
                                  : curr
                              )
                            }
                            onChange={(e) => {
                              setActiveAutocomplete({ key: row.key, field: 'code' });
                              setSpareRows((prev) =>
                                prev.map((r) =>
                                  r.key === row.key
                                    ? { ...r, productCode: e.target.value }
                                    : r
                                )
                              );
                            }}
                            placeholder="Kode OB"
                            className="w-24 shrink-0 h-9 px-2 text-xs font-mono bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-600"
                          />

                          {showAC && suggestions.length > 0 && (
                            <div className="absolute z-30 left-6 right-0 top-full mt-1 bg-white border border-slate-300 rounded-xl shadow-lg max-h-44 overflow-y-auto divide-y divide-slate-100">
                              <div className="px-2.5 py-1 bg-slate-50 text-[10px] font-medium text-slate-500">
                                Pilih Master Kode OB (atau lanjut ketik manual)
                              </div>
                              {suggestions.map((sp) => (
                                <button
                                  key={sp.id}
                                  type="button"
                                  onMouseDown={(e) => {
                                    e.preventDefault();
                                    handlePickSuggestion(row.key, sp);
                                  }}
                                  className="w-full text-left px-2.5 py-1.5 hover:bg-sky-50 flex items-center justify-between gap-2 cursor-pointer"
                                >
                                  <div className="min-w-0">
                                    <p className="text-xs font-semibold text-slate-900 truncate">
                                      {sp.name}
                                    </p>
                                    <p className="text-[11px] font-mono text-sky-700">
                                      {sp.kodeOb}
                                    </p>
                                  </div>
                                  <span className="text-[11px] text-slate-500 shrink-0">
                                    {sp.unit}
                                  </span>
                                </button>
                              ))}
                            </div>
                          )}
                        </div>

                        {/* Line 2: Jumlah + Satuan + Keterangan + Ringkas/Hapus */}
                        <div className="flex items-center gap-1.5 pl-6">
                          <input
                            type="number"
                            step="any"
                            min="0.01"
                            value={row.quantity}
                            onChange={(e) =>
                              setSpareRows((prev) =>
                                prev.map((r) =>
                                  r.key === row.key
                                    ? { ...r, quantity: e.target.value }
                                    : r
                                )
                              )
                            }
                            placeholder="Qty"
                            className="w-16 shrink-0 h-9 px-2 text-xs font-mono tabular-nums bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-600"
                          />
                          <input
                            type="text"
                            list="sparepart-units"
                            value={row.unit}
                            onChange={(e) =>
                              setSpareRows((prev) =>
                                prev.map((r) =>
                                  r.key === row.key ? { ...r, unit: e.target.value } : r
                                )
                              )
                            }
                            placeholder="Satuan"
                            className="w-16 shrink-0 h-9 px-2 text-xs bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-600"
                          />
                          <input
                            type="text"
                            value={row.note}
                            onChange={(e) =>
                              setSpareRows((prev) =>
                                prev.map((r) =>
                                  r.key === row.key ? { ...r, note: e.target.value } : r
                                )
                              )
                            }
                            placeholder="Keterangan / LK"
                            className="flex-1 min-w-0 h-9 px-2 text-xs bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-600"
                          />
                          {filled && spareRows.length > 1 && (
                            <button
                              type="button"
                              onClick={() => setActiveSpareKey(null)}
                              className="h-9 w-8 shrink-0 inline-flex items-center justify-center text-emerald-700 hover:bg-emerald-50 rounded-lg cursor-pointer"
                              aria-label="Ringkas baris"
                              title="Ringkas baris"
                            >
                              <Check className="w-4 h-4" />
                            </button>
                          )}
                          {spareRows.length > 1 && (
                            <button
                              type="button"
                              onClick={() => handleDeleteSpareRow(row.key)}
                              className="h-9 w-8 shrink-0 inline-flex items-center justify-center text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer"
                              aria-label={`Hapus baris ${idx + 1}`}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </>
            )}
          </div>

          {error && (
            <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 flex items-start gap-2.5 text-sm text-rose-800">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <div className="pt-2 pb-2 flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5 sticky bottom-0 bg-white border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="w-full sm:w-auto min-h-[46px] px-5 py-2.5 text-sm font-semibold text-slate-700 bg-white border border-slate-300 rounded-xl hover:bg-slate-50 cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              className="w-full sm:w-auto min-h-[48px] px-6 py-2.5 text-sm font-semibold text-white bg-sky-700 hover:bg-sky-800 active:scale-[0.99] rounded-xl cursor-pointer"
            >
              {isRevision ? 'Simpan Revisi MRO' : 'Simpan & Terbitkan Nomor MRO'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
