import { useMemo, useState } from 'react';
import { FileSpreadsheet } from 'lucide-react';
import { useMro } from '../context/MroContext';
import { MroDocument } from '../types/mro';
import {
  exportMroListToExcel,
  exportPeriodReportToExcel,
  PeriodSummaryExcelRow,
} from '../utils/excelExport';
import {
  formatMonthLabel,
  formatNumberId,
  formatWeekRangeLabel,
  toLocalMonthKey,
  toWeekKey,
} from '../utils/formatters';

interface ReportsViewProps {
  onNotify: (message: string, isError?: boolean) => void;
}

interface AggregatedMaterialRow {
  periodKey: string;
  periodLabel: string;
  category: 'Bahan Kimia' | 'Sparepart';
  code: string;
  name: string;
  unit: string;
  totalQty: number;
  mroNumbers: Set<string>;
}

export function ReportsView({ onNotify }: ReportsViewProps) {
  const { mros } = useMro();
  const [periodMode, setPeriodMode] = useState<'weekly' | 'monthly'>('weekly');
  const [selectedPeriod, setSelectedPeriod] = useState<string>('all');
  const [categoryTab, setCategoryTab] = useState<'kimia' | 'sparepart'>('kimia');

  const validMros = useMemo(
    () => mros.filter((m) => m.status !== 'Ditolak'),
    [mros]
  );

  // Build available period options (weeks or months)
  const periodOptions = useMemo(() => {
    const keys = new Set<string>();
    for (const mro of validMros) {
      keys.add(
        periodMode === 'weekly'
          ? toWeekKey(mro.requestedAt)
          : toLocalMonthKey(mro.requestedAt)
      );
    }
    return Array.from(keys)
      .sort((a, b) => b.localeCompare(a))
      .map((key) => ({
        key,
        label:
          periodMode === 'weekly'
            ? `Minggu (${formatWeekRangeLabel(key)})`
            : formatMonthLabel(key),
      }));
  }, [validMros, periodMode]);

  const filteredMros = useMemo(() => {
    return validMros.filter((mro) => {
      if (selectedPeriod === 'all') return true;
      const key =
        periodMode === 'weekly'
          ? toWeekKey(mro.requestedAt)
          : toLocalMonthKey(mro.requestedAt);
      return key === selectedPeriod;
    });
  }, [validMros, periodMode, selectedPeriod]);

  // Aggregate by period + type + product
  const aggregatedRows = useMemo(() => {
    const map = new Map<string, AggregatedMaterialRow>();

    for (const mro of filteredMros) {
      const pKey =
        periodMode === 'weekly'
          ? toWeekKey(mro.requestedAt)
          : toLocalMonthKey(mro.requestedAt);
      const pLabel =
        periodMode === 'weekly'
          ? formatWeekRangeLabel(pKey)
          : formatMonthLabel(pKey);
      const catLabel = mro.type === 'kimia' ? 'Bahan Kimia' : 'Sparepart';

      for (const item of mro.items) {
        const cleanCode = item.productCode || '-';
        const mapKey = `${pKey}__${mro.type}__${cleanCode}__${item.productName.toLowerCase()}__${item.unit}`;
        const existing = map.get(mapKey);
        if (existing) {
          existing.totalQty = Number((existing.totalQty + item.quantity).toFixed(2));
          existing.mroNumbers.add(mro.mroNumber);
        } else {
          map.set(mapKey, {
            periodKey: pKey,
            periodLabel: pLabel,
            category: catLabel,
            code: cleanCode,
            name: item.productName,
            unit: item.unit,
            totalQty: Number(item.quantity.toFixed(2)),
            mroNumbers: new Set([mro.mroNumber]),
          });
        }
      }
    }

    return Array.from(map.values()).sort((a, b) => {
      const pCmp = b.periodKey.localeCompare(a.periodKey);
      if (pCmp !== 0) return pCmp;
      return a.name.localeCompare(b.name);
    });
  }, [filteredMros, periodMode]);

  const visibleRows = useMemo(
    () =>
      aggregatedRows.filter((r) =>
        categoryTab === 'kimia'
          ? r.category === 'Bahan Kimia'
          : r.category === 'Sparepart'
      ),
    [aggregatedRows, categoryTab]
  );

  const handleExportPeriodExcel = () => {
    if (aggregatedRows.length === 0) {
      onNotify('Tidak ada data untuk diekspor pada periode ini.', true);
      return;
    }

    const summaryRows: PeriodSummaryExcelRow[] = aggregatedRows.map((r) => ({
      Periode: r.periodLabel,
      Kategori: r.category,
      'Kode Produk / Kode OB': r.code,
      'Nama Material': r.name,
      'Total Pemakaian': r.totalQty,
      Satuan: r.unit,
      'Jumlah MRO': r.mroNumbers.size,
    }));

    const label = periodMode === 'weekly' ? 'Weekly' : 'Monthly';
    const suffix = selectedPeriod === 'all' ? 'Semua' : selectedPeriod;
    exportPeriodReportToExcel(
      summaryRows,
      filteredMros,
      `Laporan-${label}-MRO-${suffix}.xlsx`,
      `Rekap ${label}`
    );
    onNotify(`Laporan ${label} (.xlsx) berhasil diunduh.`);
  };

  const handleExportAllMroExcel = () => {
    const target: MroDocument[] = filteredMros;
    if (target.length === 0) {
      onNotify('Tidak ada dokumen MRO untuk diekspor.', true);
      return;
    }
    exportMroListToExcel(target, `Data-MRO-Lengkap-${selectedPeriod}.xlsx`);
    onNotify('Data lengkap MRO (.xlsx) berhasil diunduh.');
  };

  return (
    <div className="space-y-5">
      {/* Header & Controls */}
      <section className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold text-sky-700">Pemantauan &amp; Rekapitulasi</p>
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">
              Laporan Weekly &amp; Monthly
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Akumulasi pemakaian bahan kimia per jenis dan sparepart per minggu / per bulan, lengkap dengan export Excel (.xlsx).
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleExportPeriodExcel}
              className="min-h-[42px] px-4 py-2 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-xl inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <FileSpreadsheet className="w-4 h-4" />
              <span>
                Export Excel ({periodMode === 'weekly' ? 'Weekly' : 'Monthly'})
              </span>
            </button>
            <button
              type="button"
              onClick={handleExportAllMroExcel}
              className="min-h-[42px] px-4 py-2 text-xs font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-xl inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <FileSpreadsheet className="w-4 h-4" />
              <span>Export Data MRO (.xlsx)</span>
            </button>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pt-3 border-t border-slate-100">
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl">
              <button
                type="button"
                onClick={() => {
                  setPeriodMode('weekly');
                  setSelectedPeriod('all');
                }}
                className={`min-h-[38px] px-3.5 py-1.5 text-xs font-semibold rounded-lg cursor-pointer ${
                  periodMode === 'weekly'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600'
                }`}
              >
                Mingguan (Weekly)
              </button>
              <button
                type="button"
                onClick={() => {
                  setPeriodMode('monthly');
                  setSelectedPeriod('all');
                }}
                className={`min-h-[38px] px-3.5 py-1.5 text-xs font-semibold rounded-lg cursor-pointer ${
                  periodMode === 'monthly'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600'
                }`}
              >
                Bulanan (Monthly)
              </button>
            </div>

            <select
              value={selectedPeriod}
              onChange={(e) => setSelectedPeriod(e.target.value)}
              aria-label="Pilih periode"
              className="min-h-[40px] px-3 py-1.5 text-xs sm:text-sm bg-white border border-slate-300 rounded-xl text-slate-900"
            >
              <option value="all">
                Semua {periodMode === 'weekly' ? 'Minggu' : 'Bulan'}
              </option>
              {periodOptions.map((opt) => (
                <option key={opt.key} value={opt.key}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl self-start md:self-auto">
            <button
              type="button"
              onClick={() => setCategoryTab('kimia')}
              className={`min-h-[38px] px-3.5 py-1.5 text-xs font-semibold rounded-lg cursor-pointer ${
                categoryTab === 'kimia'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600'
              }`}
            >
              Bahan Kimia (Per Jenis)
            </button>
            <button
              type="button"
              onClick={() => setCategoryTab('sparepart')}
              className={`min-h-[38px] px-3.5 py-1.5 text-xs font-semibold rounded-lg cursor-pointer ${
                categoryTab === 'sparepart'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600'
              }`}
            >
              Sparepart
            </button>
          </div>
        </div>
      </section>

      {/* Report Table */}
      <section className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
        {visibleRows.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">
            Belum ada pemakaian {categoryTab === 'kimia' ? 'bahan kimia' : 'sparepart'} pada periode yang dipilih.
          </div>
        ) : (
          <>
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                    <th className="py-3 px-4">
                      {periodMode === 'weekly' ? 'Periode Minggu' : 'Bulan'}
                    </th>
                    <th className="py-3 px-4">
                      {categoryTab === 'kimia' ? 'Kode Produk' : 'Kode OB'}
                    </th>
                    <th className="py-3 px-4">
                      {categoryTab === 'kimia' ? 'Nama Bahan Kimia' : 'Nama Sparepart'}
                    </th>
                    <th className="py-3 px-4 text-right">Total Pemakaian</th>
                    <th className="py-3 px-4">Satuan</th>
                    <th className="py-3 px-4 text-right">Jumlah MRO</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {visibleRows.map((row, idx) => (
                    <tr
                      key={`${row.periodKey}-${row.code}-${row.name}-${idx}`}
                      className="hover:bg-slate-50"
                    >
                      <td className="py-3 px-4 text-xs font-medium text-slate-700 whitespace-nowrap">
                        {row.periodLabel}
                      </td>
                      <td className="py-3 px-4 font-mono text-xs font-semibold text-slate-600">
                        {row.code}
                      </td>
                      <td className="py-3 px-4 font-bold text-slate-900">{row.name}</td>
                      <td className="py-3 px-4 text-right font-mono font-bold tabular-nums text-slate-900">
                        {formatNumberId(row.totalQty)}
                      </td>
                      <td className="py-3 px-4 text-slate-600">{row.unit}</td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-600">
                        {row.mroNumbers.size} MRO
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="md:hidden divide-y divide-slate-200">
              {visibleRows.map((row, idx) => (
                <div
                  key={`${row.periodKey}-${row.code}-${row.name}-${idx}`}
                  className="p-4 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-[11px] font-medium text-slate-500">
                      {row.periodLabel} · <span className="font-mono">{row.code}</span>
                    </p>
                    <p className="text-sm font-bold text-slate-900 mt-0.5">{row.name}</p>
                    <p className="text-xs text-slate-500 font-mono tabular-nums">
                      {row.mroNumbers.size} MRO
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-base font-bold font-mono tabular-nums text-slate-900">
                      {formatNumberId(row.totalQty)} {row.unit}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </section>
    </div>
  );
}
