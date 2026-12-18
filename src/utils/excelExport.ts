import * as XLSX from 'xlsx';
import { MroDocument, SparepartMasterItem } from '../types/mro';
import { formatDateNumericId, formatTimeId } from './formatters';

export interface MroExcelRow {
  'No MRO': string;
  Tanggal: string;
  Jam: string;
  Jenis: string;
  Departemen: string;
  'Judul Pekerjaan': string;
  'Product Number / Kode OB': string;
  'Nama Barang / Bahan Kimia': string;
  Jumlah: number;
  Satuan: string;
  Keterangan: string;
  'Pemohon (Leader/SPV)': string;
  'Status / Approval': string;
}

export function flattenMrosToExcelRows(mros: MroDocument[]): MroExcelRow[] {
  const rows: MroExcelRow[] = [];
  const sorted = [...mros].sort(
    (a, b) => new Date(a.requestedAt).getTime() - new Date(b.requestedAt).getTime()
  );

  for (const mro of sorted) {
    const approvalText = mro.approverAction
      ? `${mro.status} (${mro.approverAction.name})`
      : mro.status;

    for (const item of mro.items) {
      rows.push({
        'No MRO': mro.mroNumber,
        Tanggal: formatDateNumericId(mro.requestedAt),
        Jam: `${formatTimeId(mro.requestedAt)} WIB`,
        Jenis: mro.type === 'kimia' ? 'Bahan Kimia' : 'Sparepart',
        Departemen: mro.department,
        'Judul Pekerjaan': mro.title,
        'Product Number / Kode OB': item.productCode || '-',
        'Nama Barang / Bahan Kimia': item.productName,
        Jumlah: item.quantity,
        Satuan: item.unit,
        Keterangan: item.note || '-',
        'Pemohon (Leader/SPV)': `${mro.requesterName} (${mro.requesterTitle})`,
        'Status / Approval': approvalText,
      });
    }
  }

  return rows;
}

export function exportMroListToExcel(mros: MroDocument[], filename: string) {
  const rows = flattenMrosToExcelRows(mros);
  const ws = XLSX.utils.json_to_sheet(rows);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Detail MRO');
  XLSX.writeFile(wb, filename);
}

export interface PeriodSummaryExcelRow {
  Periode: string;
  Kategori: string;
  'Kode / Product Number': string;
  'Nama Material': string;
  'Total Pemakaian': number;
  Satuan: string;
  'Jumlah MRO': number;
}

export function exportPeriodReportToExcel(
  summaryRows: PeriodSummaryExcelRow[],
  detailMros: MroDocument[],
  filename: string,
  summarySheetName: string
) {
  const wb = XLSX.utils.book_new();
  const wsSummary = XLSX.utils.json_to_sheet(summaryRows);
  XLSX.utils.book_append_sheet(wb, wsSummary, summarySheetName);

  const detailRows = flattenMrosToExcelRows(detailMros);
  const wsDetail = XLSX.utils.json_to_sheet(detailRows);
  XLSX.utils.book_append_sheet(wb, wsDetail, 'Detail Transaksi MRO');

  XLSX.writeFile(wb, filename);
}

export interface MonthlyMatrixExcelRow {
  Kategori: string;
  'Kode / Master': string;
  'Nama Material': string;
  Satuan: string;
  Jan: number;
  Feb: number;
  Mar: number;
  Apr: number;
  Mei: number;
  Jun: number;
  Jul: number;
  Agu: number;
  Sep: number;
  Okt: number;
  Nov: number;
  Des: number;
  Total: number;
}

export function exportMonthlyMatrixToExcel(
  matrixRows: MonthlyMatrixExcelRow[],
  detailMros: MroDocument[],
  filename: string,
  yearLabel: string
) {
  const wb = XLSX.utils.book_new();
  const wsMatrix = XLSX.utils.json_to_sheet(matrixRows);
  XLSX.utils.book_append_sheet(wb, wsMatrix, `Rekap Jan-Des ${yearLabel}`);

  const detailRows = flattenMrosToExcelRows(detailMros);
  const wsDetail = XLSX.utils.json_to_sheet(detailRows);
  XLSX.utils.book_append_sheet(wb, wsDetail, 'Detail Transaksi MRO');

  XLSX.writeFile(wb, filename);
}

export function downloadSparepartTemplateExcel() {
  const sampleRows = [
    { 'Kode OB': 'OB-10280', 'Nama Barang': 'Impeller Pompa 269x197', Satuan: 'pcs' },
    { 'Kode OB': 'OB-10444', 'Nama Barang': 'Strainer Y-Cylindrical', Satuan: 'pcs' },
    { 'Kode OB': 'OB-20112', 'Nama Barang': 'Mur & Baut M12', Satuan: 'pcs' },
    { 'Kode OB': 'OB-30510', 'Nama Barang': 'Selang Udara Festo 12', Satuan: 'meter' },
    { 'Kode OB': 'OB-40021', 'Nama Barang': 'Kain Majun', Satuan: 'kg' },
  ];
  const ws = XLSX.utils.json_to_sheet(sampleRows);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Master Sparepart');
  XLSX.writeFile(wb, 'Template-Master-Sparepart-Kode-OB.xlsx');
}

export async function parseSparepartExcelFile(
  file: File
): Promise<Omit<SparepartMasterItem, 'id'>[]> {
  const buffer = await file.arrayBuffer();
  const wb = XLSX.read(buffer, { type: 'array' });
  const firstSheetName = wb.SheetNames[0];
  if (!firstSheetName) return [];

  const ws = wb.Sheets[firstSheetName];
  const rawRows = XLSX.utils.sheet_to_json<Record<string, unknown>>(ws, { defval: '' });

  const parsed: Omit<SparepartMasterItem, 'id'>[] = [];
  for (const row of rawRows) {
    const normalized: Record<string, string> = {};
    for (const [k, v] of Object.entries(row)) {
      normalized[k.trim().toLowerCase()] = String(v ?? '').trim();
    }

    const kodeOb =
      normalized['kode ob'] ||
      normalized['kode_ob'] ||
      normalized['kode'] ||
      normalized['product number'] ||
      normalized['search key'] ||
      '';

    const name =
      normalized['nama barang'] ||
      normalized['nama_barang'] ||
      normalized['nama material'] ||
      normalized['product name'] ||
      normalized['nama'] ||
      '';

    const unit =
      normalized['satuan'] ||
      normalized['uom'] ||
      normalized['unit'] ||
      'pcs';

    if (name) {
      parsed.push({
        kodeOb: kodeOb || '-',
        name,
        unit: unit || 'pcs',
      });
    }
  }

  return parsed;
}
