import { useMemo, useState } from 'react';
import { FileSpreadsheet } from 'lucide-react';
import { useMro } from '../context/MroContext';
import { MroDocument } from '../types/mro';
import {
  exportMonthlyMatrixToExcel,
  exportMroListToExcel,
  exportPeriodReportToExcel,
  MonthlyMatrixExcelRow,
  PeriodSummaryExcelRow,
} from '../utils/excelExport';
import { formatDateId, formatNumberId, toLocalDateKey } from '../utils/formatters';

interface ReportsViewProps {
  onNotify: (message: string, isError?: boolean) => void;
}

const MONTH_SHORT_LABELS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'Mei',
  'Jun',
  'Jul',
  'Agu',
  'Sep',
  'Okt',
  'Nov',
  'Des',
] as const;

interface RangeSummaryRow {
  category: 'Bahan Kimia' | 'Sparepart';
  code: string;
  name: string;
  unit: string;
  totalQty: number;
  mroNumbers: Set<string>;
}

interface MonthlyMatrixRow {
  category: 'Bahan Kimia' | 'Sparepart';
  code: string;
  name: string;
  unit: string;
  months: number[]; // length 12 (0 = Jan .. 11 = Des)
  total: number;
}

export function ReportsView({ onNotify }: ReportsViewProps) {
  const { mros, chemicals } = useMro();
  const [periodMode, setPeriodMode] = useState<'range' | 'monthly'>('range');
  const [categoryTab, setCategoryTab] = useState<'kimia' | 'sparepart'>('kimia');

  // Flexible Date Range state (default: 7 days ending today e.g. 2026-12-10 .. 2026-12-16)
  const [startDate, setStartDate] = useState<string>(() => {
    const d = new Date();
    d.setDate(d.getDate() - 6);
    return toLocalDateKey(d);
  });
  const [endDate, setEndDate] = useState<string>(() => toLocalDateKey(new Date()));

  // Monthly Jan-Dec Year selector
  const availableYears = useMemo(() => {
    const years = new Set<number>([2026]);
    for (const m of mros) {
      years.add(new Date(m.requestedAt).getFullYear());
    }
    return Array.from(years).sort((a, b) => b - a);
  }, [mros]);

  const [selectedYear, setSelectedYear] = useState<number>(2026);

  const validMros = useMemo(
    () => mros.filter((m) => m.status !== 'Ditolak'),
    [mros]
  );

  // Filter MROs within custom Date Range [startDate, endDate]
  const rangeMros = useMemo(() => {
    const minDate = startDate <= endDate ? startDate : endDate;
    const maxDate = startDate <= endDate ? endDate : startDate;
    return validMros.filter((mro) => {
      const dKey = toLocalDateKey(mro.requestedAt);
      return (!minDate || dKey >= minDate) && (!maxDate || dKey <= maxDate);
    });
  }, [validMros, startDate, endDate]);

  const rangeSummaryRows = useMemo(() => {
    const map = new Map<string, RangeSummaryRow>();
    for (const mro of rangeMros) {
      const catLabel = mro.type === 'kimia' ? 'Bahan Kimia' : 'Sparepart';
      for (const item of mro.items) {
        let groupCode = item.productCode || '-';
        if (mro.type === 'kimia') {
          const matched =
            chemicals.find((c) => c.code === item.chemicalCode) ||
            chemicals.find(
              (c) => c.name.toLowerCase() === item.productName.trim().toLowerCase()
            );
          groupCode = matched?.code || item.chemicalCode || '-';
        }
        const mapKey = `${mro.type}__${groupCode}__${item.productName.toLowerCase()}__${item.unit}`;
        const existing = map.get(mapKey);
        if (existing) {
          existing.totalQty = Number((existing.totalQty + item.quantity).toFixed(2));
          existing.mroNumbers.add(mro.mroNumber);
        } else {
          map.set(mapKey, {
            category: catLabel,
            code: groupCode,
            name: item.productName,
            unit: item.unit,
            totalQty: Number(item.quantity.toFixed(2)),
            mroNumbers: new Set([mro.mroNumber]),
          });
        }
      }
    }
    return Array.from(map.values()).sort((a, b) => a.name.localeCompare(b.name));
  }, [rangeMros, chemicals]);

  const visibleRangeRows = useMemo(
    () =>
      rangeSummaryRows.filter((r) =>
        categoryTab === 'kimia'
          ? r.category === 'Bahan Kimia'
          : r.category === 'Sparepart'
      ),
    [rangeSummaryRows, categoryTab]
  );

  // Filter MROs for selected year (Jan - Dec)
  const yearMros = useMemo(
    () =>
      validMros.filter((mro) => new Date(mro.requestedAt).getFullYear() === selectedYear),
    [validMros, selectedYear]
  );

  // Build 12-Month Matrix (Januari - Desember)
  const monthlyMatrixRows = useMemo(() => {
    const map = new Map<string, MonthlyMatrixRow>();

    // Pre-seed all 8 chemical types so Jan-Des table always lists all chemical types cleanly
    for (const c of chemicals) {
      map.set(`kimia__${c.code}`, {
        category: 'Bahan Kimia',
        code: c.code,
        name: c.name,
        unit: c.unit,
        months: Array(12).fill(0),
        total: 0,
      });
    }

    for (const mro of yearMros) {
      const mIdx = new Date(mro.requestedAt).getMonth(); // 0..11
      const catLabel = mro.type === 'kimia' ? 'Bahan Kimia' : 'Sparepart';

      for (const item of mro.items) {
        let mapKey = '';
        let displayCode = item.productCode || '-';

        if (mro.type === 'kimia') {
          const matched =
            chemicals.find((c) => c.code === item.chemicalCode) ||
            chemicals.find(
              (c) => c.name.toLowerCase() === item.productName.trim().toLowerCase()
            );
          displayCode = matched?.code || item.chemicalCode || '-';
          mapKey = `kimia__${displayCode}`;
        } else {
          mapKey = `sparepart__${displayCode}__${item.productName.toLowerCase()}__${item.unit}`;
        }

        let row = map.get(mapKey);
        if (!row) {
          row = {
            category: catLabel,
            code: displayCode,
            name: item.productName,
            unit: item.unit,
            months: Array(12).fill(0),
            total: 0,
          };
          map.set(mapKey, row);
        }

        row.months[mIdx] = Number((row.months[mIdx] + item.quantity).toFixed(2));
        row.total = Number((row.total + item.quantity).toFixed(2));
      }
    }

    return Array.from(map.values()).sort((a, b) => {
      if (a.category !== b.category) return a.category.localeCompare(b.category);
      return b.total - a.total || a.name.localeCompare(b.name);
    });
  }, [yearMros, chemicals]);

  const visibleMonthlyRows = useMemo(
    () =>
      monthlyMatrixRows.filter((r) =>
        categoryTab === 'kimia'
          ? r.category === 'Bahan Kimia'
          : r.category === 'Sparepart'
      ),
    [monthlyMatrixRows, categoryTab]
  );

  const handleApplyPreset = (preset: '7days' | 'nov2026' | 'dec2026') => {
    if (preset === 'nov2026') {
      setStartDate('2026-11-01');
      setEndDate('2026-11-30');
    } else if (preset === 'dec2026') {
      setStartDate('2026-12-01');
      setEndDate('2026-12-31');
    } else {
      const end = new Date();
      const start = new Date();
      start.setDate(end.getDate() - 6);
      setStartDate(toLocalDateKey(start));
      setEndDate(toLocalDateKey(end));
    }
  };

  const handleExportRangeExcel = () => {
    if (rangeSummaryRows.length === 0) {
      onNotify('Tidak ada data pada rentang tanggal tersebut.', true);
      return;
    }
    const label = `${formatDateId(startDate)} s.d. ${formatDateId(endDate)}`;
    const summaryRows: PeriodSummaryExcelRow[] = rangeSummaryRows.map((r) => ({
      Periode: label,
      Kategori: r.category,
      'Kode / Product Number': r.code,
      'Nama Material': r.name,
      'Total Pemakaian': r.totalQty,
      Satuan: r.unit,
      'Jumlah MRO': r.mroNumbers.size,
    }));

    exportPeriodReportToExcel(
      summaryRows,
      rangeMros,
      `Laporan-MRO-${startDate}_sd_${endDate}.xlsx`,
      'Rekap Rentang Tanggal'
    );
    onNotify('Laporan rentang tanggal (.xlsx) berhasil diunduh.');
  };

  const handleExportMonthlyExcel = () => {
    if (yearMros.length === 0) {
      onNotify(`Tidak ada data MRO pada tahun ${selectedYear}.`, true);
      return;
    }
    const matrixRows: MonthlyMatrixExcelRow[] = monthlyMatrixRows.map((r) => ({
      Kategori: r.category,
      'Kode / Master': r.code,
      'Nama Material': r.name,
      Satuan: r.unit,
      Jan: r.months[0],
      Feb: r.months[1],
      Mar: r.months[2],
      Apr: r.months[3],
      Mei: r.months[4],
      Jun: r.months[5],
      Jul: r.months[6],
      Agu: r.months[7],
      Sep: r.months[8],
      Okt: r.months[9],
      Nov: r.months[10],
      Des: r.months[11],
      Total: r.total,
    }));

    exportMonthlyMatrixToExcel(
      matrixRows,
      yearMros,
      `Laporan-Monthly-Jan-Des-${selectedYear}.xlsx`,
      String(selectedYear)
    );
    onNotify(`Laporan Monthly Jan–Des ${selectedYear} (.xlsx) berhasil diunduh.`);
  };

  const handleExportDetailMro = () => {
    const target: MroDocument[] = periodMode === 'range' ? rangeMros : yearMros;
    if (target.length === 0) {
      onNotify('Tidak ada dokumen MRO untuk diekspor.', true);
      return;
    }
    const suffix = periodMode === 'range' ? `${startDate}_sd_${endDate}` : `Tahun-${selectedYear}`;
    exportMroListToExcel(target, `Data-MRO-Lengkap-${suffix}.xlsx`);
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
              Laporan Rentang Tanggal &amp; Monthly (Jan–Des)
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Pilih rentang tanggal bebas atau akumulasi bulanan Januari–Desember per jenis bahan kimia &amp; sparepart.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={periodMode === 'range' ? handleExportRangeExcel : handleExportMonthlyExcel}
              className="min-h-[42px] px-4 py-2 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-xl inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <FileSpreadsheet className="w-4 h-4" />
              <span>
                {periodMode === 'range'
                  ? 'Export Excel (Rentang Tanggal)'
                  : `Export Excel (Jan–Des ${selectedYear})`}
              </span>
            </button>
            <button
              type="button"
              onClick={handleExportDetailMro}
              className="min-h-[42px] px-4 py-2 text-xs font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-xl inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <FileSpreadsheet className="w-4 h-4" />
              <span>Export Detail MRO (.xlsx)</span>
            </button>
          </div>
        </div>

        {/* Mode & Filters */}
        <div className="flex flex-col gap-3 pt-3 border-t border-slate-100">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl w-full md:w-auto">
              <button
                type="button"
                onClick={() => setPeriodMode('range')}
                className={`flex-1 md:flex-initial min-h-[38px] px-3.5 py-1.5 text-xs font-semibold rounded-lg cursor-pointer whitespace-nowrap ${
                  periodMode === 'range'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600'
                }`}
              >
                Rentang Tanggal
              </button>
              <button
                type="button"
                onClick={() => setPeriodMode('monthly')}
                className={`flex-1 md:flex-initial min-h-[38px] px-3.5 py-1.5 text-xs font-semibold rounded-lg cursor-pointer whitespace-nowrap ${
                  periodMode === 'monthly'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600'
                }`}
              >
                Monthly (Jan–Des)
              </button>
            </div>

            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl w-full md:w-auto">
              <button
                type="button"
                onClick={() => setCategoryTab('kimia')}
                className={`flex-1 md:flex-initial min-h-[38px] px-3.5 py-1.5 text-xs font-semibold rounded-lg cursor-pointer whitespace-nowrap ${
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
                className={`flex-1 md:flex-initial min-h-[38px] px-3.5 py-1.5 text-xs font-semibold rounded-lg cursor-pointer whitespace-nowrap ${
                  categoryTab === 'sparepart'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600'
                }`}
              >
                Sparepart
              </button>
            </div>
          </div>

          {periodMode === 'range' ? (
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 p-3 rounded-xl bg-slate-50 border border-slate-200">
              <div className="grid grid-cols-2 gap-2.5 sm:flex sm:items-center sm:gap-3">
                <div>
                  <label
                    htmlFor="report-start-date"
                    className="block text-[11px] font-semibold text-slate-600 mb-1"
                  >
                    Tanggal Mulai
                  </label>
                  <input
                    id="report-start-date"
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full min-h-[40px] px-3 py-1.5 text-xs font-mono bg-white border border-slate-300 rounded-lg text-slate-900"
                  />
                </div>
                <div>
                  <label
                    htmlFor="report-end-date"
                    className="block text-[11px] font-semibold text-slate-600 mb-1"
                  >
                    Tanggal Selesai
                  </label>
                  <input
                    id="report-end-date"
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="w-full min-h-[40px] px-3 py-1.5 text-xs font-mono bg-white border border-slate-300 rounded-lg text-slate-900"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => handleApplyPreset('7days')}
                  className="min-h-[34px] px-2.5 py-1 text-xs font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-100 rounded-lg cursor-pointer"
                >
                  7 Hari Terakhir
                </button>
                <button
                  type="button"
                  onClick={() => handleApplyPreset('nov2026')}
                  className="min-h-[34px] px-2.5 py-1 text-xs font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-100 rounded-lg cursor-pointer"
                >
                  Nov 2026
                </button>
                <button
                  type="button"
                  onClick={() => handleApplyPreset('dec2026')}
                  className="min-h-[34px] px-2.5 py-1 text-xs font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-100 rounded-lg cursor-pointer"
                >
                  Des 2026
                </button>
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-between gap-3 p-3 rounded-xl bg-slate-50 border border-slate-200">
              <span className="text-xs font-semibold text-slate-700">
                Akumulasi Bulanan Januari – Desember
              </span>
              <select
                value={selectedYear}
                onChange={(e) => setSelectedYear(Number(e.target.value))}
                aria-label="Pilih Tahun Laporan"
                className="min-h-[38px] px-3 py-1.5 text-xs font-mono font-semibold bg-white border border-slate-300 rounded-lg text-slate-900"
              >
                {availableYears.map((yr) => (
                  <option key={yr} value={yr}>
                    Tahun {yr}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>
      </section>

      {/* Report Content */}
      {periodMode === 'range' ? (
        <section className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
          <div className="px-4 sm:px-5 py-3 border-b border-slate-200 flex items-center justify-between gap-2">
            <h2 className="text-sm font-bold text-slate-900">
              Rekap {categoryTab === 'kimia' ? 'Bahan Kimia' : 'Sparepart'} ({formatDateId(startDate)} – {formatDateId(endDate)})
            </h2>
            <span className="text-xs font-mono text-slate-500 tabular-nums">
              {rangeMros.length} total MRO
            </span>
          </div>

          {visibleRangeRows.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-500">
              Tidak ada pemakaian {categoryTab === 'kimia' ? 'bahan kimia' : 'sparepart'} pada rentang tanggal ini.
            </div>
          ) : (
            <>
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                      <th className="py-3 px-4">
                        {categoryTab === 'kimia' ? 'Kode Kimia' : 'Kode OB'}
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
                    {visibleRangeRows.map((row, idx) => (
                      <tr key={`${row.code}-${row.name}-${idx}`} className="hover:bg-slate-50">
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
                {visibleRangeRows.map((row, idx) => (
                  <div
                    key={`${row.code}-${row.name}-${idx}`}
                    className="p-4 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="text-[11px] font-mono text-slate-500">{row.code}</p>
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
      ) : (
        /* MONTHLY JANUARI - DESEMBER MATRIX */
        <section className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
          <div className="px-4 sm:px-5 py-3 border-b border-slate-200 flex items-center justify-between gap-2">
            <h2 className="text-sm font-bold text-slate-900">
              Akumulasi Januari – Desember {selectedYear} (
              {categoryTab === 'kimia' ? 'Per Jenis Bahan Kimia' : 'Sparepart'})
            </h2>
            <span className="text-xs font-mono text-slate-500 tabular-nums">
              {yearMros.length} MRO di {selectedYear}
            </span>
          </div>

          {visibleMonthlyRows.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-500">
              Belum ada pemakaian {categoryTab === 'kimia' ? 'bahan kimia' : 'sparepart'} pada tahun {selectedYear}.
            </div>
          ) : (
            <>
              <div className="hidden lg:block overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 font-semibold text-slate-600">
                      <th className="py-2.5 px-3 sticky left-0 bg-slate-50 z-10 min-w-[160px]">
                        {categoryTab === 'kimia' ? 'Bahan Kimia' : 'Nama Sparepart'}
                      </th>
                      <th className="py-2.5 px-2">Sat</th>
                      {MONTH_SHORT_LABELS.map((mLabel) => (
                        <th key={mLabel} className="py-2.5 px-2 text-right font-mono">
                          {mLabel}
                        </th>
                      ))}
                      <th className="py-2.5 px-3 text-right font-mono bg-slate-100 text-slate-900">
                        Total
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {visibleMonthlyRows.map((row) => (
                      <tr key={`${row.code}-${row.name}`} className="hover:bg-slate-50">
                        <td className="py-2.5 px-3 sticky left-0 bg-white z-10 border-r border-slate-100">
                          <span className="font-bold text-slate-900 block">{row.name}</span>
                          <span className="font-mono text-[10px] text-slate-500">{row.code}</span>
                        </td>
                        <td className="py-2.5 px-2 text-slate-600">{row.unit}</td>
                        {row.months.map((val, idx) => (
                          <td
                            key={idx}
                            className={`py-2.5 px-2 text-right font-mono tabular-nums ${
                              val > 0 ? 'text-slate-900 font-medium' : 'text-slate-300'
                            }`}
                          >
                            {val > 0 ? formatNumberId(val) : '0'}
                          </td>
                        ))}
                        <td className="py-2.5 px-3 text-right font-mono font-bold tabular-nums bg-slate-50 text-slate-900">
                          {formatNumberId(row.total)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile / Tablet Compact Jan-Dec Cards */}
              <div className="lg:hidden divide-y divide-slate-200">
                {visibleMonthlyRows.map((row) => (
                  <div key={`${row.code}-${row.name}`} className="p-4 space-y-2.5">
                    <div className="flex items-baseline justify-between gap-2">
                      <div>
                        <p className="text-sm font-bold text-slate-900">{row.name}</p>
                        <p className="text-[11px] font-mono text-slate-500">{row.code}</p>
                      </div>
                      <span className="text-sm font-bold font-mono tabular-nums text-sky-800">
                        Total: {formatNumberId(row.total)} {row.unit}
                      </span>
                    </div>

                    <div className="grid grid-cols-4 sm:grid-cols-6 gap-1.5 text-[11px]">
                      {MONTH_SHORT_LABELS.map((mLabel, idx) => {
                        const val = row.months[idx];
                        return (
                          <div
                            key={mLabel}
                            className={`px-2 py-1 rounded border ${
                              val > 0
                                ? 'bg-slate-50 border-slate-200 text-slate-900'
                                : 'bg-white border-slate-100 text-slate-400'
                            }`}
                          >
                            <span className="block text-[10px] text-slate-500">{mLabel}</span>
                            <span className="font-mono font-semibold tabular-nums">
                              {val > 0 ? formatNumberId(val) : '0'}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </section>
      )}
    </div>
  );
}
