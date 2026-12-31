import React, { useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  CheckSquare,
  ChevronRight,
  ClipboardCopy,
  Download,
  Edit3,
  FileSpreadsheet,
  FileText,
  Plus,
  Search,
  Send,
  Square,
  Upload,
  X,
} from 'lucide-react';
import { useMro } from '../context/MroContext';
import { MroDocument, MroStatus, MroType } from '../types/mro';
import {
  downloadSparepartTemplateExcel,
  exportMroListToExcel,
  parseSparepartExcelFile,
} from '../utils/excelExport';
import {
  formatDateId,
  formatDateLongId,
  formatNumberId,
  formatTimeId,
  toLocalDateKey,
} from '../utils/formatters';
import { ChemicalStockBoard } from './ChemicalStockBoard';
import { CalendarDayBadge, MonthlyCalendar } from './MonthlyCalendar';
import { MroStatusLabel } from './StatusText';

interface LogisticsDashboardProps {
  onPrintMro: (mro: MroDocument, gsStatus?: 'Belum Input GS' | 'Sudah Input GS') => void;
  onEditMro: (mro: MroDocument) => void;
  onNotify: (message: string, isError?: boolean) => void;
  activeTab: 'gs' | 'sparepart' | 'stok_master' | 'semua';
  onTabChange: (tab: 'gs' | 'sparepart' | 'stok_master' | 'semua') => void;
}

interface ChemicalSummaryRow {
  groupKey: string;
  productCode: string;
  productName: string;
  unit: string;
  totalQuantity: number;
  eventCount: number;
  transactions: {
    mro: MroDocument;
    quantity: number;
    manualProductNumber: string;
    note: string;
  }[];
}

export function LogisticsDashboard({
  onPrintMro,
  onEditMro,
  onNotify,
  activeTab,
  onTabChange,
}: LogisticsDashboardProps) {
  const {
    mros,
    chemicals,
    gsDailyMap,
    sparepartMaster,
    toggleDailyGsStatus,
    toggleSparepartCheck,
    sendMroToPlantManager,
    addSparepartMaster,
    importSpareparts,
  } = useMro();

  const todayStr = toLocalDateKey(new Date());
  const yesterdayStr = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() - 1);
    return toLocalDateKey(d);
  }, []);

  const [selectedDate, setSelectedDate] = useState(todayStr);
  const [selectedChemKey, setSelectedChemKey] = useState<string | null>(null);

  // Tab 2 Sparepart filter
  const [sparepartScope, setSparepartScope] = useState<'all' | 'date'>('all');
  const [sparepartProgressFilter, setSparepartProgressFilter] = useState<
    'semua' | 'belum' | 'selesai'
  >('semua');

  // Tab 3 Master Sparepart (Kode OB)
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [spareSearch, setSpareSearch] = useState('');
  const [newKodeOb, setNewKodeOb] = useState('');
  const [newSpareName, setNewSpareName] = useState('');
  const [newSpareUnit, setNewSpareUnit] = useState('pcs');

  // Tab 4 Search All MRO
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<'semua' | MroType>('semua');
  const [statusFilter, setStatusFilter] = useState<'semua' | MroStatus>('semua');

  const awaitingSendCount = useMemo(
    () => mros.filter((m) => m.status === 'Diperiksa Logistik').length,
    [mros]
  );

  const isSparepartComplete = (m: MroDocument) =>
    Boolean(m.sparepartChecks?.stockCardUpdated) &&
    Boolean(m.sparepartChecks?.gsCreated) &&
    m.status !== 'Diperiksa Logistik' &&
    Boolean(m.sentToPmAt);

  // Calendar day counts & status markers
  const calendarDayData = useMemo(() => {
    const map: Record<string, CalendarDayBadge> = {};
    const spareTracker: Record<string, { count: number; allDone: boolean }> = {};

    for (const mro of mros) {
      if (mro.status === 'Ditolak') continue;
      if (activeTab === 'gs' && mro.type !== 'kimia') continue;
      if (activeTab === 'sparepart' && mro.type !== 'sparepart') continue;
      const key = toLocalDateKey(mro.requestedAt);

      if (activeTab === 'sparepart') {
        const isDone = isSparepartComplete(mro);
        if (!spareTracker[key]) {
          spareTracker[key] = { count: 1, allDone: isDone };
        } else {
          spareTracker[key].count += 1;
          spareTracker[key].allDone = spareTracker[key].allDone && isDone;
        }
      } else {
        if (!map[key]) {
          map[key] = {
            count: 1,
            gsDone: activeTab === 'gs' ? gsDailyMap[key]?.status === 'Sudah Input GS' : false,
          };
        } else {
          map[key].count += 1;
        }
      }
    }

    if (activeTab === 'sparepart') {
      for (const [key, info] of Object.entries(spareTracker)) {
        map[key] = {
          count: info.count,
          gsDone: info.allDone,
          title: info.allDone
            ? `${info.count} MRO · Lengkap (Kartu Stok, GS, & Kirim PM)`
            : `${info.count} MRO · Belum lengkap (Kartu Stok / GS / Kirim PM)`,
        };
      }
    }

    return map;
  }, [mros, activeTab, gsDailyMap]);

  const selectedDateGsStatus: 'Belum Input GS' | 'Sudah Input GS' =
    gsDailyMap[selectedDate]?.status || 'Belum Input GS';

  // Tab 1: Chemical daily accumulation (00.00 - 23.59), grouped by chemical type
  const chemicalSummary = useMemo(() => {
    const map = new Map<string, ChemicalSummaryRow>();

    const matchingMros = mros
      .filter((m) => m.type === 'kimia' && m.status !== 'Ditolak')
      .filter((m) => toLocalDateKey(m.requestedAt) === selectedDate)
      .sort((a, b) => new Date(a.requestedAt).getTime() - new Date(b.requestedAt).getTime());

    for (const mro of matchingMros) {
      for (const item of mro.items) {
        const matchedChem =
          chemicals.find((c) => c.code === item.chemicalCode) ||
          chemicals.find((c) => c.code === item.productCode) ||
          chemicals.find(
            (c) => c.name.toLowerCase() === item.productName.trim().toLowerCase()
          );
        const chemCode = matchedChem?.code || item.chemicalCode || item.productName;
        const groupKey = chemCode;

        const existing = map.get(groupKey);
        if (existing) {
          existing.totalQuantity = Number((existing.totalQuantity + item.quantity).toFixed(2));
          existing.eventCount += 1;
          existing.transactions.push({
            mro,
            quantity: item.quantity,
            manualProductNumber: item.productCode,
            note: item.note,
          });
        } else {
          map.set(groupKey, {
            groupKey,
            productCode: chemCode,
            productName: item.productName,
            unit: item.unit,
            totalQuantity: Number(item.quantity.toFixed(2)),
            eventCount: 1,
            transactions: [
              {
                mro,
                quantity: item.quantity,
                manualProductNumber: item.productCode,
                note: item.note,
              },
            ],
          });
        }
      }
    }

    return Array.from(map.values()).sort((a, b) =>
      a.productCode.localeCompare(b.productCode)
    );
  }, [mros, chemicals, selectedDate]);

  const activeDrilldown = useMemo(() => {
    if (!selectedChemKey) return null;
    return chemicalSummary.find((r) => r.groupKey === selectedChemKey) || null;
  }, [chemicalSummary, selectedChemKey]);

  const totalChemEvents = useMemo(
    () =>
      mros.filter(
        (m) =>
          m.type === 'kimia' &&
          m.status !== 'Ditolak' &&
          toLocalDateKey(m.requestedAt) === selectedDate
      ).length,
    [mros, selectedDate]
  );

  // Tab 2: Sparepart list per MRO
  const sparepartMros = useMemo(() => {
    return mros
      .filter((m) => m.type === 'sparepart' && m.status !== 'Ditolak')
      .filter((m) =>
        sparepartScope === 'date' ? toLocalDateKey(m.requestedAt) === selectedDate : true
      )
      .filter((m) => {
        const done = isSparepartComplete(m);
        if (sparepartProgressFilter === 'belum') return !done;
        if (sparepartProgressFilter === 'selesai') return done;
        return true;
      })
      .sort((a, b) => new Date(b.requestedAt).getTime() - new Date(a.requestedAt).getTime());
  }, [mros, sparepartScope, selectedDate, sparepartProgressFilter]);

  const pendingChecklistCount = useMemo(
    () =>
      mros.filter(
        (m) =>
          m.type === 'sparepart' &&
          m.status !== 'Ditolak' &&
          !isSparepartComplete(m)
      ).length,
    [mros]
  );

  // Tab 3: Master Sparepart search
  const filteredSparepartMaster = useMemo(() => {
    const q = spareSearch.trim().toLowerCase();
    if (!q) return sparepartMaster;
    return sparepartMaster.filter(
      (s) => s.kodeOb.toLowerCase().includes(q) || s.name.toLowerCase().includes(q)
    );
  }, [sparepartMaster, spareSearch]);

  // Tab 4: All MRO search
  const filteredAllMros = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return mros
      .filter((m) => (typeFilter === 'semua' ? true : m.type === typeFilter))
      .filter((m) => (statusFilter === 'semua' ? true : m.status === statusFilter))
      .filter((m) => {
        if (!q) return true;
        const dateStr = toLocalDateKey(m.requestedAt);
        const itemMatch = m.items.some(
          (i) =>
            i.productCode.toLowerCase().includes(q) ||
            i.productName.toLowerCase().includes(q)
        );
        return (
          m.mroNumber.toLowerCase().includes(q) ||
          m.title.toLowerCase().includes(q) ||
          m.department.toLowerCase().includes(q) ||
          m.requesterName.toLowerCase().includes(q) ||
          dateStr.includes(q) ||
          itemMatch
        );
      })
      .sort((a, b) => new Date(b.requestedAt).getTime() - new Date(a.requestedAt).getTime());
  }, [mros, searchQuery, typeFilter, statusFilter]);

  const handleSelectDate = (dateKey: string) => {
    setSelectedDate(dateKey);
    setSelectedChemKey(null);
  };

  const handleSendToPm = (mro: MroDocument) => {
    const res = sendMroToPlantManager(mro.id);
    onNotify(res.message, !res.ok);
  };

  const handleExportDailyChemicalExcel = () => {
    const dayMros = mros.filter(
      (m) =>
        m.type === 'kimia' &&
        m.status !== 'Ditolak' &&
        toLocalDateKey(m.requestedAt) === selectedDate
    );
    if (dayMros.length === 0) {
      onNotify('Tidak ada transaksi kimia pada tanggal tersebut.', true);
      return;
    }
    exportMroListToExcel(dayMros, `Rekap-Kimia-${selectedDate}.xlsx`);
    onNotify(`Data MRO kimia tanggal ${selectedDate} (.xlsx) berhasil diunduh.`);
  };

  const handleCopySummary = async () => {
    if (chemicalSummary.length === 0) {
      onNotify('Tidak ada data untuk disalin.', true);
      return;
    }
    const lines = [
      `REKAP HARIAN BAHAN KIMIA (GS 00.00-23.59) - ${selectedDate} [${selectedDateGsStatus}]`,
      ...chemicalSummary.map(
        (r) =>
          `${r.productCode}\t${r.productName}\t${formatNumberId(r.totalQuantity)} ${r.unit}\t(${r.eventCount} MRO)`
      ),
    ];
    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      onNotify('Ringkasan rekap harian disalin ke clipboard.');
    } catch {
      onNotify('Gagal menyalin otomatis. Gunakan Export Excel.', true);
    }
  };

  const handleImportSparepartFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const items = await parseSparepartExcelFile(file);
      const res = importSpareparts(items);
      onNotify(res.message, !res.ok);
    } catch {
      onNotify(
        'Gagal membaca file Excel. Pastikan format kolom Kode OB, Nama Barang, Satuan.',
        true
      );
    } finally {
      e.target.value = '';
    }
  };

  const handleAddSparepartManual = (e: React.FormEvent) => {
    e.preventDefault();
    const res = addSparepartMaster({
      kodeOb: newKodeOb,
      name: newSpareName,
      unit: newSpareUnit,
    });
    onNotify(res.message, !res.ok);
    if (res.ok) {
      setNewKodeOb('');
      setNewSpareName('');
      setNewSpareUnit('pcs');
    }
  };

  return (
    <div className="space-y-5">
      {/* Header & Main Tabs */}
      <section className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <p className="text-xs font-semibold text-sky-700">Logistik / Gudang</p>
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">
              Pemeriksaan MRO, Rekap GS, Stok Kimia &amp; Kode OB
            </h1>
          </div>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-600">
            <span>
              MRO Kimia ({formatDateId(selectedDate)}):{' '}
              <strong className="font-mono tabular-nums text-slate-900">{totalChemEvents}</strong>
            </span>
            <span aria-hidden="true">·</span>
            <span>
              Perlu Kirim ke PM:{' '}
              <strong className="font-mono tabular-nums text-sky-700">{awaitingSendCount}</strong>
            </span>
          </div>
        </div>

        {/* Alert banner for newly submitted MROs awaiting Logistik check & Send to PM */}
        {awaitingSendCount > 0 && (
          <div className="p-3 rounded-xl bg-sky-50 border border-sky-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
            <p className="text-xs text-sky-900">
              Ada <strong className="font-mono">{awaitingSendCount} MRO</strong> baru masuk dari
              lapangan yang menunggu dicek / direvisi oleh Logistik sebelum dikirim ke Plant Manager.
            </p>
            <button
              type="button"
              onClick={() => {
                setStatusFilter('Diperiksa Logistik');
                onTabChange('semua');
              }}
              className="min-h-[36px] px-3.5 py-1.5 text-xs font-semibold text-white bg-sky-700 hover:bg-sky-800 rounded-lg inline-flex items-center gap-1.5 cursor-pointer self-start sm:self-auto whitespace-nowrap"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Cek &amp; Kirim ke PM ({awaitingSendCount})</span>
            </button>
          </div>
        )}

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 p-1 bg-slate-100 rounded-xl">
          <button
            type="button"
            onClick={() => onTabChange('gs')}
            className={`min-h-[40px] px-3 py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
              activeTab === 'gs'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            1. Rekap Harian Kimia
          </button>
          <button
            type="button"
            onClick={() => onTabChange('sparepart')}
            className={`min-h-[40px] px-3 py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
              activeTab === 'sparepart'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            2. Sparepart ({pendingChecklistCount})
          </button>
          <button
            type="button"
            onClick={() => onTabChange('stok_master')}
            className={`min-h-[40px] px-3 py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
              activeTab === 'stok_master'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            3. Stok Kimia &amp; Kode OB
          </button>
          <button
            type="button"
            onClick={() => onTabChange('semua')}
            className={`min-h-[40px] px-3 py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
              activeTab === 'semua'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            4. Semua MRO ({mros.length})
          </button>
        </div>
      </section>

      {/* TAB 1 & TAB 2: Visual Calendar + Workspace */}
      {(activeTab === 'gs' || activeTab === 'sparepart') && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-4 space-y-3">
            <MonthlyCalendar
              selectedDate={selectedDate}
              onSelectDate={handleSelectDate}
              dayData={calendarDayData}
              subtitle={
                activeTab === 'gs'
                  ? 'Angka = jumlah MRO kimia · Hijau = Sudah Input GS'
                  : 'Angka = jumlah MRO sparepart · Hijau = Lengkap semua'
              }
            />

            {activeTab === 'sparepart' && (
              <div className="bg-white border border-slate-200 rounded-xl px-3.5 py-2.5 flex flex-col gap-1.5 text-xs text-slate-700">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-sm bg-slate-300 shrink-0" />
                  <span>Belum lengkap (minimal 1 belum Kartu Stok / GS / Kirim PM)</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-sm bg-emerald-200 border border-emerald-400 shrink-0" />
                  <span>Lengkap semua (Kartu Stok, GS, &amp; Kirim PM)</span>
                </span>
              </div>
            )}

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleSelectDate(todayStr)}
                className={`flex-1 min-h-[40px] px-3 py-2 text-xs font-semibold rounded-xl border cursor-pointer ${
                  selectedDate === todayStr
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                }`}
              >
                Hari Ini
              </button>
              <button
                type="button"
                onClick={() => handleSelectDate(yesterdayStr)}
                className={`flex-1 min-h-[40px] px-3 py-2 text-xs font-semibold rounded-xl border cursor-pointer ${
                  selectedDate === yesterdayStr
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                }`}
              >
                Kemarin
              </button>
            </div>
          </div>

          <div className="lg:col-span-8 space-y-4">
            {activeTab === 'gs' ? (
              <>
                <section className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <p className="text-xs text-slate-500">
                        Cut-off 00.00–23.59 WIB · {totalChemEvents} MRO Kimia
                      </p>
                      <h2 className="text-base sm:text-lg font-bold text-slate-900">
                        {formatDateLongId(selectedDate)}
                      </h2>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`text-xs font-bold px-2.5 py-1 rounded-lg border ${
                          selectedDateGsStatus === 'Sudah Input GS'
                            ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                            : 'bg-amber-50 text-amber-800 border-amber-200'
                        }`}
                      >
                        {selectedDateGsStatus}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          toggleDailyGsStatus(selectedDate);
                          onNotify(
                            selectedDateGsStatus === 'Sudah Input GS'
                              ? `Status GS tanggal ${formatDateId(selectedDate)} diubah ke Belum Input GS.`
                              : `Tanggal ${formatDateId(selectedDate)} ditandai Sudah Input GS.`
                          );
                        }}
                        className={`min-h-[42px] px-4 py-2 text-xs font-semibold rounded-xl flex items-center gap-1.5 cursor-pointer whitespace-nowrap transition-colors ${
                          selectedDateGsStatus === 'Sudah Input GS'
                            ? 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                            : 'bg-sky-700 text-white hover:bg-sky-800'
                        }`}
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        <span>
                          {selectedDateGsStatus === 'Sudah Input GS'
                            ? 'Batalkan Status GS'
                            : 'Tandai Tanggal Ini Sudah Input GS'}
                        </span>
                      </button>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={handleCopySummary}
                      className="min-h-[38px] px-3.5 py-1.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <ClipboardCopy className="w-3.5 h-3.5" />
                      <span>Salin Rekap</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleExportDailyChemicalExcel}
                      className="min-h-[38px] px-3.5 py-1.5 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-xl inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <FileSpreadsheet className="w-3.5 h-3.5" />
                      <span>Export Excel (.xlsx)</span>
                    </button>
                  </div>
                </section>

                {chemicalSummary.length === 0 ? (
                  <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center">
                    <p className="text-sm font-semibold text-slate-800">
                      Tidak ada pemakaian bahan kimia pada {formatDateLongId(selectedDate)}
                    </p>
                  </div>
                ) : (
                  <section className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
                    <div className="px-4 sm:px-5 py-3 border-b border-slate-200">
                      <h3 className="text-sm font-bold text-slate-900">
                        Akumulasi Pemakaian per Bahan Kimia
                      </h3>
                      <p className="text-xs text-slate-500">
                        Klik baris bahan kimia untuk melihat rincian MRO per jam, merevisi langsung, atau mengirim ke Plant Manager.
                      </p>
                    </div>

                    <div className="divide-y divide-slate-100">
                      {chemicalSummary.map((row) => {
                        const isSelected = selectedChemKey === row.groupKey;
                        return (
                          <button
                            key={row.groupKey}
                            type="button"
                            onClick={() =>
                              setSelectedChemKey(isSelected ? null : row.groupKey)
                            }
                            className={`w-full text-left px-4 sm:px-5 py-3.5 flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                              isSelected ? 'bg-sky-50/70' : 'hover:bg-slate-50'
                            }`}
                          >
                            <div className="min-w-0">
                              <div className="flex items-center gap-2 text-xs text-slate-500">
                                <span className="font-mono font-semibold text-slate-700">
                                  {row.productCode}
                                </span>
                                <span aria-hidden="true">·</span>
                                <span className="font-mono tabular-nums">
                                  {row.eventCount} pembubuhan MRO
                                </span>
                              </div>
                              <p className="text-sm sm:text-base font-bold text-slate-900 mt-0.5 flex items-center gap-1.5">
                                <span>{row.productName}</span>
                                <ChevronRight
                                  className={`w-4 h-4 text-slate-400 transition-transform ${
                                    isSelected ? 'rotate-90 text-sky-700' : ''
                                  }`}
                                />
                              </p>
                            </div>

                            <div className="text-right shrink-0">
                              <p className="text-base sm:text-lg font-bold font-mono tabular-nums text-slate-900">
                                {formatNumberId(row.totalQuantity)} {row.unit}
                              </p>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </section>
                )}

                {activeDrilldown && (
                  <section className="bg-white border border-sky-200 rounded-2xl overflow-hidden">
                    <div className="px-4 sm:px-5 py-3.5 border-b border-sky-100 bg-sky-50/40 flex items-center justify-between gap-3">
                      <div>
                        <p className="text-xs font-semibold text-sky-700">
                          Rincian Per Kejadian · {formatDateId(selectedDate)}
                        </p>
                        <h3 className="text-sm sm:text-base font-bold text-slate-900">
                          {activeDrilldown.productName} (
                          <span className="font-mono tabular-nums">
                            {formatNumberId(activeDrilldown.totalQuantity)} {activeDrilldown.unit}
                          </span>
                          )
                        </h3>
                      </div>
                      <button
                        type="button"
                        onClick={() => setSelectedChemKey(null)}
                        className="min-h-[38px] min-w-[38px] rounded-lg text-slate-500 hover:bg-white flex items-center justify-center cursor-pointer"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="divide-y divide-slate-200">
                      {activeDrilldown.transactions.map(
                        ({ mro, quantity, manualProductNumber, note }) => (
                          <div
                            key={`${mro.id}-${quantity}`}
                            className="p-3.5 sm:px-5 flex flex-col gap-2.5"
                          >
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                              <div className="space-y-0.5 min-w-0">
                                <div className="flex flex-wrap items-center gap-x-2 text-xs">
                                  <span className="font-mono font-bold text-slate-900 tabular-nums">
                                    {formatTimeId(mro.requestedAt)} WIB
                                  </span>
                                  <span aria-hidden="true">·</span>
                                  <span className="font-mono font-semibold text-sky-700">
                                    No. {mro.mroNumber}
                                  </span>
                                  {manualProductNumber && (
                                    <>
                                      <span aria-hidden="true">·</span>
                                      <span className="font-mono text-slate-700">
                                        Kode: {manualProductNumber}
                                      </span>
                                    </>
                                  )}
                                  <span aria-hidden="true">·</span>
                                  <MroStatusLabel status={mro.status} />
                                </div>
                                <p className="text-xs text-slate-600">
                                  {mro.requesterName} ({mro.requesterTitle})
                                  {note ? ` · ${note}` : ''}
                                </p>
                              </div>
                              <span className="font-mono font-bold text-sm text-slate-900 tabular-nums shrink-0">
                                {formatNumberId(quantity)} {activeDrilldown.unit}
                              </span>
                            </div>

                            <div className="flex flex-wrap items-center gap-2">
                              <button
                                type="button"
                                onClick={() => onPrintMro(mro, selectedDateGsStatus)}
                                className="min-h-[36px] px-3 py-1.5 text-xs font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg inline-flex items-center gap-1.5 cursor-pointer"
                              >
                                <FileText className="w-3.5 h-3.5" />
                                <span>Lihat / Cetak Form MRO</span>
                              </button>
                              {mro.status !== 'Ditolak' && (
                                <button
                                  type="button"
                                  onClick={() => onEditMro(mro)}
                                  className="min-h-[36px] px-3 py-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg inline-flex items-center gap-1.5 cursor-pointer"
                                >
                                  <Edit3 className="w-3.5 h-3.5" />
                                  <span>Revisi Langsung</span>
                                </button>
                              )}
                              {mro.status === 'Diperiksa Logistik' && (
                                <button
                                  type="button"
                                  onClick={() => handleSendToPm(mro)}
                                  className="min-h-[36px] px-3.5 py-1.5 text-xs font-semibold text-white bg-sky-700 hover:bg-sky-800 rounded-lg inline-flex items-center gap-1.5 cursor-pointer"
                                >
                                  <Send className="w-3.5 h-3.5" />
                                  <span>Kirim ke Plant Manager</span>
                                </button>
                              )}
                            </div>
                          </div>
                        )
                      )}
                    </div>
                  </section>
                )}
              </>
            ) : (
              /* TAB 2: SPAREPART PER MRO */
              <div className="space-y-4">
                <section className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl w-full sm:w-auto">
                    <button
                      type="button"
                      onClick={() => setSparepartScope('all')}
                      className={`flex-1 sm:flex-initial min-h-[38px] px-3 py-1.5 text-xs font-semibold rounded-lg cursor-pointer whitespace-nowrap ${
                        sparepartScope === 'all'
                          ? 'bg-white text-slate-900 shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      Semua Tanggal
                    </button>
                    <button
                      type="button"
                      onClick={() => setSparepartScope('date')}
                      className={`flex-1 sm:flex-initial min-h-[38px] px-3 py-1.5 text-xs font-semibold rounded-lg cursor-pointer whitespace-nowrap ${
                        sparepartScope === 'date'
                          ? 'bg-white text-slate-900 shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      Tgl {formatDateId(selectedDate)}
                    </button>
                  </div>

                  <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl w-full sm:w-auto">
                    {(
                      [
                        { value: 'semua', label: 'Semua' },
                        { value: 'belum', label: 'Belum Lengkap' },
                        { value: 'selesai', label: 'Sudah Lengkap' },
                      ] as const
                    ).map((f) => (
                      <button
                        key={f.value}
                        type="button"
                        onClick={() => setSparepartProgressFilter(f.value)}
                        className={`flex-1 sm:flex-initial min-h-[38px] px-3 py-1.5 text-xs font-semibold rounded-lg cursor-pointer whitespace-nowrap ${
                          sparepartProgressFilter === f.value
                            ? 'bg-white text-slate-900 shadow-xs'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>
                </section>

                {sparepartMros.length === 0 ? (
                  <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center">
                    <p className="text-sm font-semibold text-slate-800">
                      Tidak ada MRO Sparepart pada filter ini
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {sparepartMros.map((mro) => {
                      const stockChecked = Boolean(mro.sparepartChecks?.stockCardUpdated);
                      const gsChecked = Boolean(mro.sparepartChecks?.gsCreated);

                      return (
                        <article
                          key={mro.id}
                          className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 space-y-3"
                        >
                          <div className="flex flex-wrap items-start justify-between gap-2">
                            <div className="flex flex-wrap items-center gap-x-2 text-xs text-slate-500">
                              <span className="font-mono font-bold text-slate-900 tabular-nums">
                                No. {mro.mroNumber}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span className="font-mono tabular-nums">
                                {formatDateId(mro.requestedAt)} {formatTimeId(mro.requestedAt)} WIB
                              </span>
                              <span aria-hidden="true">·</span>
                              <span>
                                {mro.requesterName} ({mro.requesterTitle})
                              </span>
                            </div>
                            <MroStatusLabel status={mro.status} />
                          </div>

                          <div className="border-t border-slate-100 pt-2.5 space-y-1.5">
                            {mro.items.map((item, idx) => (
                              <div
                                key={item.id}
                                className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1 text-sm"
                              >
                                <div className="min-w-0">
                                  <span className="font-mono text-xs text-slate-400 mr-2">
                                    {idx + 1}.
                                  </span>
                                  <span className="font-semibold text-slate-900">
                                    {item.productName}
                                  </span>
                                  {item.productCode && (
                                    <span className="font-mono text-xs text-sky-700 ml-2">
                                      [{item.productCode}]
                                    </span>
                                  )}
                                  {item.note && (
                                    <span className="text-xs text-slate-500 ml-2">
                                      — {item.note}
                                    </span>
                                  )}
                                </div>
                                <span className="font-mono font-bold text-slate-900 tabular-nums shrink-0">
                                  {formatNumberId(item.quantity)} {item.unit}
                                </span>
                              </div>
                            ))}
                          </div>

                          <div className="pt-3 border-t border-slate-100 flex flex-col gap-3">
                            <div className="flex flex-col sm:flex-row gap-2">
                              <button
                                type="button"
                                onClick={() => {
                                  toggleSparepartCheck(mro.id, 'stockCardUpdated');
                                  onNotify(
                                    stockChecked
                                      ? `No. ${mro.mroNumber}: Ceklis Kartu Stok dibatalkan.`
                                      : `No. ${mro.mroNumber}: Sudah Update Kartu Stok.`
                                  );
                                }}
                                className={`min-h-[40px] px-3.5 py-2 rounded-xl border text-xs font-semibold flex items-center gap-2 cursor-pointer ${
                                  stockChecked
                                    ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                                    : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                                }`}
                              >
                                {stockChecked ? (
                                  <CheckSquare className="w-4 h-4 text-emerald-700 shrink-0" />
                                ) : (
                                  <Square className="w-4 h-4 text-slate-400 shrink-0" />
                                )}
                                <span>Sudah Update Kartu Stok</span>
                              </button>

                              <button
                                type="button"
                                onClick={() => {
                                  toggleSparepartCheck(mro.id, 'gsCreated');
                                  onNotify(
                                    gsChecked
                                      ? `No. ${mro.mroNumber}: Ceklis GS dibatalkan.`
                                      : `No. ${mro.mroNumber}: Sudah Buat GS.`
                                  );
                                }}
                                className={`min-h-[40px] px-3.5 py-2 rounded-xl border text-xs font-semibold flex items-center gap-2 cursor-pointer ${
                                  gsChecked
                                    ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                                    : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                                }`}
                              >
                                {gsChecked ? (
                                  <CheckSquare className="w-4 h-4 text-emerald-700 shrink-0" />
                                ) : (
                                  <Square className="w-4 h-4 text-slate-400 shrink-0" />
                                )}
                                <span>Sudah Buat GS</span>
                              </button>
                            </div>

                            <div className="flex flex-wrap items-center gap-2">
                              <button
                                type="button"
                                onClick={() => onPrintMro(mro)}
                                className="min-h-[38px] px-3.5 py-1.5 text-xs font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-xl inline-flex items-center gap-1.5 cursor-pointer"
                              >
                                <FileText className="w-3.5 h-3.5" />
                                <span>Lihat / Cetak Form MRO</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => onEditMro(mro)}
                                className="min-h-[38px] px-3 py-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-xl inline-flex items-center gap-1.5 cursor-pointer"
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                                <span>Revisi Langsung</span>
                              </button>
                              {mro.status === 'Diperiksa Logistik' && (
                                <button
                                  type="button"
                                  onClick={() => handleSendToPm(mro)}
                                  className="min-h-[38px] px-3.5 py-1.5 text-xs font-semibold text-white bg-sky-700 hover:bg-sky-800 rounded-xl inline-flex items-center gap-1.5 cursor-pointer"
                                >
                                  <Send className="w-3.5 h-3.5" />
                                  <span>Kirim ke Plant Manager</span>
                                </button>
                              )}
                            </div>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: STOK BAHAN KIMIA + MASTER SPAREPART KODE OB */}
      {activeTab === 'stok_master' && (
        <div className="space-y-6">
          <ChemicalStockBoard canEdit={true} onNotify={onNotify} />

          <section className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 space-y-4">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  Master Data Sparepart &amp; Kode OB ({sparepartMaster.length} item)
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Upload daftar sparepart (.xlsx / .csv) berisi kolom Kode OB, Nama Barang, dan Satuan untuk autocomplete di form MRO Teknisi.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={downloadSparepartTemplateExcel}
                  className="min-h-[40px] px-3.5 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  <span>Download Template Excel</span>
                </button>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".xlsx,.xls,.csv"
                  onChange={handleImportSparepartFile}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="min-h-[40px] px-4 py-2 text-xs font-semibold text-white bg-sky-700 hover:bg-sky-800 rounded-xl inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Upload className="w-4 h-4" />
                  <span>Import Excel / CSV</span>
                </button>
              </div>
            </div>

            <form
              onSubmit={handleAddSparepartManual}
              className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 p-3.5 rounded-xl bg-slate-50 border border-slate-200"
            >
              <input
                type="text"
                value={newKodeOb}
                onChange={(e) => setNewKodeOb(e.target.value)}
                placeholder="Kode OB (cth: OB-10280)"
                className="sm:col-span-3 min-h-[40px] px-3 py-1.5 text-xs font-mono bg-white border border-slate-300 rounded-lg"
              />
              <input
                type="text"
                value={newSpareName}
                onChange={(e) => setNewSpareName(e.target.value)}
                placeholder="Nama Barang (wajib)"
                className="sm:col-span-5 min-h-[40px] px-3 py-1.5 text-xs bg-white border border-slate-300 rounded-lg"
                required
              />
              <input
                type="text"
                value={newSpareUnit}
                onChange={(e) => setNewSpareUnit(e.target.value)}
                placeholder="Satuan (pcs)"
                className="sm:col-span-2 min-h-[40px] px-3 py-1.5 text-xs bg-white border border-slate-300 rounded-lg"
                required
              />
              <button
                type="submit"
                className="sm:col-span-2 min-h-[40px] px-3 py-1.5 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg inline-flex items-center justify-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Tambah</span>
              </button>
            </form>

            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={spareSearch}
                onChange={(e) => setSpareSearch(e.target.value)}
                placeholder="Cari Kode OB atau Nama Barang..."
                className="w-full min-h-[42px] pl-10 pr-3.5 py-2 text-sm bg-white border border-slate-300 rounded-xl"
              />
            </div>

            <div className="overflow-x-auto border border-slate-200 rounded-xl">
              <table className="w-full text-left border-collapse text-xs sm:text-sm">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-slate-600">
                    <th className="py-2.5 px-4 font-semibold">Kode OB</th>
                    <th className="py-2.5 px-4 font-semibold">Nama Barang</th>
                    <th className="py-2.5 px-4 font-semibold">Satuan</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredSparepartMaster.map((sp) => (
                    <tr key={sp.id} className="hover:bg-slate-50">
                      <td className="py-2.5 px-4 font-mono font-semibold text-sky-700 whitespace-nowrap">
                        {sp.kodeOb}
                      </td>
                      <td className="py-2.5 px-4 font-medium text-slate-900">{sp.name}</td>
                      <td className="py-2.5 px-4 text-slate-600">{sp.unit}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}

      {/* TAB 4: SEMUA MRO */}
      {activeTab === 'semua' && (
        <div className="space-y-4">
          <div className="bg-white border border-slate-200 rounded-2xl p-4 flex flex-col lg:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari No. MRO (5 digit), Kode / Product No, tanggal, pemohon, atau nama barang..."
                className="w-full min-h-[44px] pl-10 pr-3.5 py-2 text-sm bg-white border border-slate-300 rounded-xl text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-600"
              />
            </div>
            <div className="flex flex-wrap gap-2">
              <select
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value as 'semua' | MroType)}
                aria-label="Filter jenis MRO"
                className="min-h-[44px] px-3 py-2 text-xs sm:text-sm bg-white border border-slate-300 rounded-xl text-slate-900"
              >
                <option value="semua">Semua Departemen</option>
                <option value="kimia">Produksi (Bahan Kimia)</option>
                <option value="sparepart">Maintenance (Sparepart)</option>
              </select>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as 'semua' | MroStatus)}
                aria-label="Filter status MRO"
                className="min-h-[44px] px-3 py-2 text-xs sm:text-sm bg-white border border-slate-300 rounded-xl text-slate-900"
              >
                <option value="semua">Semua Status</option>
                <option value="Diperiksa Logistik">Diperiksa Logistik</option>
                <option value="Menunggu Approval">Menunggu Approval (PM)</option>
                <option value="Disetujui Plant Manager">Disetujui</option>
                <option value="Ditolak">Ditolak</option>
              </select>
              <button
                type="button"
                onClick={() => {
                  if (filteredAllMros.length === 0) {
                    onNotify('Tidak ada MRO untuk diekspor.', true);
                    return;
                  }
                  exportMroListToExcel(filteredAllMros, 'Daftar-MRO-Lengkap.xlsx');
                  onNotify('Daftar MRO (.xlsx) berhasil diunduh.');
                }}
                className="min-h-[44px] px-4 py-2 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-xl inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <FileSpreadsheet className="w-4 h-4" />
                <span>Export Excel</span>
              </button>
            </div>
          </div>

          <section className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
            {filteredAllMros.length === 0 ? (
              <div className="p-8 text-center text-sm text-slate-500">
                Tidak ada dokumen MRO yang sesuai pencarian.
              </div>
            ) : (
              <div className="divide-y divide-slate-200">
                {filteredAllMros.slice(0, 80).map((mro) => (
                  <div
                    key={mro.id}
                    className="p-4 sm:px-5 flex flex-col lg:flex-row lg:items-center justify-between gap-3 hover:bg-slate-50/60"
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
                        <span className="text-slate-700 font-medium">
                          {mro.department} ({mro.requesterName})
                        </span>
                        <span aria-hidden="true">·</span>
                        <MroStatusLabel status={mro.status} />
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
                      {mro.revisionHistory && mro.revisionHistory.length > 0 && (
                        <p className="text-[11px] text-slate-500">
                          Revisi terakhir:{' '}
                          {mro.revisionHistory[mro.revisionHistory.length - 1].note} (oleh{' '}
                          {mro.revisionHistory[mro.revisionHistory.length - 1].byName})
                        </p>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() =>
                          onPrintMro(
                            mro,
                            mro.type === 'kimia'
                              ? gsDailyMap[toLocalDateKey(mro.requestedAt)]?.status ||
                                  'Belum Input GS'
                              : undefined
                          )
                        }
                        className="min-h-[38px] px-3 py-1.5 text-xs font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-xl inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                      >
                        <FileText className="w-3.5 h-3.5" />
                        <span>Lihat / Cetak Form MRO</span>
                      </button>

                      {mro.status !== 'Ditolak' && (
                        <button
                          type="button"
                          onClick={() => onEditMro(mro)}
                          className="min-h-[38px] px-3 py-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-xl inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          <span>Revisi</span>
                        </button>
                      )}

                      {mro.status === 'Diperiksa Logistik' && (
                        <button
                          type="button"
                          onClick={() => handleSendToPm(mro)}
                          className="min-h-[38px] px-3.5 py-1.5 text-xs font-semibold text-white bg-sky-700 hover:bg-sky-800 rounded-xl inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                        >
                          <Send className="w-3.5 h-3.5" />
                          <span>Kirim ke Plant Manager</span>
                        </button>
                      )}
                    </div>
                  </div>
                ))}
                {filteredAllMros.length > 80 && (
                  <div className="px-5 py-3 text-xs text-slate-500 bg-slate-50 text-center">
                    Menampilkan 80 transaksi terbaru dari total {filteredAllMros.length} MRO. Gunakan pencarian atau Export Excel untuk melihat seluruh data.
                  </div>
                )}
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
