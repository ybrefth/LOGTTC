import {
  ChemicalMaterial,
  ChemicalStockLog,
  GsDailyStatus,
  MroDocument,
  SparepartMasterItem,
  UserAccount,
} from '../types/mro';
import { toLocalDateKey } from '../utils/formatters';

export const OPCO_NAME = 'PT. Traya Tirta Cisadane';

export const DEMO_USERS: UserAccount[] = [
  {
    username: 'operator',
    password: '1234',
    name: 'Andi Pratama',
    npp: '10421',
    role: 'operator',
    roleLabel: 'Leader / SPV Produksi',
    department: 'Produksi',
    title: 'Leader / SPV Produksi',
    description: 'Catat pengambilan bahan kimia produksi & pantau stok kimia.',
  },
  {
    username: 'teknisi',
    password: '1234',
    name: 'Budi Santoso',
    npp: '10518',
    role: 'teknisi',
    roleLabel: 'Leader / SPV Maintenance',
    department: 'Maintenance',
    title: 'Leader / SPV Maintenance',
    description: 'Buat MRO sparepart (pencarian Kode OB) multi-item.',
  },
  {
    username: 'plantmanager',
    password: '1234',
    name: 'Hendra Wijaya',
    npp: '10089',
    role: 'plantmanager',
    roleLabel: 'Plant Manager',
    department: 'Operasional',
    title: 'Plant Manager',
    description: 'Setujui/tolak MRO, pantau stok kimia, & lihat laporan.',
  },
  {
    username: 'logistik',
    password: '1234',
    name: 'Rina Kusuma',
    npp: '10304',
    role: 'logistik',
    roleLabel: 'Logistik / Gudang',
    department: 'Logistik & Gudang',
    title: 'Admin Gudang & Inventory',
    description: 'Rekap GS harian, update stok kimia, master Kode OB, & laporan Excel.',
  },
];

export function buildSeedChemicals(nowIso: string): ChemicalMaterial[] {
  return [
    { id: 'mat-chm-001', code: 'CHM-001', name: 'Kapur Powder', unit: 'kg', stock: 1850, minStock: 500, updatedAt: nowIso },
    { id: 'mat-chm-002', code: 'CHM-002', name: 'PAS', unit: 'kg', stock: 1120, minStock: 300, updatedAt: nowIso },
    { id: 'mat-chm-003', code: 'CHM-003', name: 'Purefloc', unit: 'kg', stock: 940, minStock: 250, updatedAt: nowIso },
    { id: 'mat-chm-004', code: 'CHM-004', name: 'PAC', unit: 'kg', stock: 2150, minStock: 600, updatedAt: nowIso },
    { id: 'mat-chm-005', code: 'CHM-005', name: 'Klorin', unit: 'kg', stock: 645, minStock: 200, updatedAt: nowIso },
    { id: 'mat-chm-006', code: 'CHM-006', name: 'Kaporit', unit: 'kg', stock: 480, minStock: 150, updatedAt: nowIso },
    { id: 'mat-chm-007', code: 'CHM-007', name: 'Caustic Soda', unit: 'kg', stock: 850, minStock: 250, updatedAt: nowIso },
    { id: 'mat-chm-008', code: 'CHM-008', name: 'Polymer', unit: 'kg', stock: 295, minStock: 100, updatedAt: nowIso },
  ];
}

export const INITIAL_SPAREPART_MASTER: SparepartMasterItem[] = [
  { id: 'sp-1', kodeOb: 'OB-10280', name: 'Impeller Pompa 269x197', unit: 'pcs' },
  { id: 'sp-2', kodeOb: 'OB-10444', name: 'Strainer Y-Cylindrical', unit: 'pcs' },
  { id: 'sp-3', kodeOb: 'OB-20112', name: 'Mur & Baut M12', unit: 'pcs' },
  { id: 'sp-4', kodeOb: 'OB-30510', name: 'Selang Udara Festo 12', unit: 'meter' },
  { id: 'sp-5', kodeOb: 'OB-40021', name: 'Kain Majun', unit: 'kg' },
  { id: 'sp-6', kodeOb: 'OB-40025', name: 'Sarung Tangan Kerja', unit: 'pcs' },
  { id: 'sp-7', kodeOb: 'OB-50108', name: 'Bearing Pompa 6308-2RS', unit: 'pcs' },
  { id: 'sp-8', kodeOb: 'OB-50210', name: 'Mechanical Seal 40mm', unit: 'set' },
];

function makeDateAt(daysOffset: number, hour: number, minute: number): string {
  const d = new Date();
  d.setDate(d.getDate() + daysOffset);
  d.setHours(hour, minute, 0, 0);
  return d.toISOString();
}

export function buildSeedData(): {
  chemicals: ChemicalMaterial[];
  chemicalLogs: ChemicalStockLog[];
  sparepartMaster: SparepartMasterItem[];
  mros: MroDocument[];
  gsDailyMap: Record<string, GsDailyStatus>;
} {
  const nowIso = new Date().toISOString();
  const chemicals = buildSeedChemicals(nowIso);

  const yesterdayDate = new Date();
  yesterdayDate.setDate(yesterdayDate.getDate() - 1);
  const yesterdayDateStr = toLocalDateKey(yesterdayDate);

  const eightDaysAgoDate = new Date();
  eightDaysAgoDate.setDate(eightDaysAgoDate.getDate() - 8);
  const eightDaysAgoStr = toLocalDateKey(eightDaysAgoDate);

  const mros: MroDocument[] = [
    {
      id: 'mro-v3-1',
      mroNumber: '00001',
      type: 'kimia',
      department: 'Produksi',
      opco: OPCO_NAME,
      title: 'Pengambilan Bahan Kimia',
      requestedAt: makeDateAt(-8, 8, 30),
      createdAt: makeDateAt(-8, 8, 30),
      requesterUsername: 'operator',
      requesterName: 'Andi Pratama',
      requesterNpp: '10421',
      requesterTitle: 'Leader / SPV Produksi',
      status: 'Disetujui Plant Manager',
      approverAction: {
        name: 'Hendra Wijaya',
        npp: '10089',
        title: 'Plant Manager',
        at: makeDateAt(-8, 9, 15),
        decision: 'approved',
      },
      items: [
        {
          id: 'it-1',
          productCode: 'CHM-004',
          productName: 'PAC',
          unit: 'kg',
          quantity: 175,
          note: 'Dosing clarifier shift pagi',
        },
        {
          id: 'it-2',
          productCode: 'CHM-002',
          productName: 'PAS',
          unit: 'kg',
          quantity: 80,
          note: 'Dosing air baku',
        },
      ],
    },
    {
      id: 'mro-v3-2',
      mroNumber: '00002',
      type: 'kimia',
      department: 'Produksi',
      opco: OPCO_NAME,
      title: 'Pengambilan Bahan Kimia',
      requestedAt: makeDateAt(-1, 4, 0),
      createdAt: makeDateAt(-1, 4, 0),
      requesterUsername: 'operator',
      requesterName: 'Andi Pratama',
      requesterNpp: '10421',
      requesterTitle: 'Leader / SPV Produksi',
      status: 'Disetujui Plant Manager',
      approverAction: {
        name: 'Hendra Wijaya',
        npp: '10089',
        title: 'Plant Manager',
        at: makeDateAt(-1, 7, 30),
        decision: 'approved',
      },
      items: [
        {
          id: 'it-3',
          productCode: 'CHM-004',
          productName: 'PAC',
          unit: 'kg',
          quantity: 150,
          note: 'Dosing awal jam 04:00 WIB',
        },
        {
          id: 'it-4',
          productCode: 'CHM-007',
          productName: 'Caustic Soda',
          unit: 'kg',
          quantity: 40,
          note: 'Kontrol alkalinitas bak air bersih',
        },
      ],
    },
    {
      id: 'mro-v3-3',
      mroNumber: '00003',
      type: 'kimia',
      department: 'Produksi',
      opco: OPCO_NAME,
      title: 'Pengambilan Bahan Kimia',
      requestedAt: makeDateAt(-1, 9, 30),
      createdAt: makeDateAt(-1, 9, 30),
      requesterUsername: 'operator',
      requesterName: 'Andi Pratama',
      requesterNpp: '10421',
      requesterTitle: 'Leader / SPV Produksi',
      status: 'Disetujui Plant Manager',
      approverAction: {
        name: 'Hendra Wijaya',
        npp: '10089',
        title: 'Plant Manager',
        at: makeDateAt(-1, 10, 5),
        decision: 'approved',
      },
      items: [
        {
          id: 'it-5',
          productCode: 'CHM-004',
          productName: 'PAC',
          unit: 'kg',
          quantity: 125,
          note: 'Penambahan bak koagulasi jam 09:30',
        },
        {
          id: 'it-6',
          productCode: 'CHM-006',
          productName: 'Kaporit',
          unit: 'kg',
          quantity: 20,
          note: 'Bak filter pasir cepat',
        },
      ],
    },
    {
      id: 'mro-v3-4',
      mroNumber: '00004',
      type: 'sparepart',
      department: 'Maintenance',
      opco: OPCO_NAME,
      title: 'Pengambilan Material Gudang',
      requestedAt: makeDateAt(-1, 15, 20),
      createdAt: makeDateAt(-1, 15, 20),
      requesterUsername: 'teknisi',
      requesterName: 'Budi Santoso',
      requesterNpp: '10518',
      requesterTitle: 'Leader / SPV Maintenance',
      status: 'Disetujui Plant Manager',
      approverAction: {
        name: 'Hendra Wijaya',
        npp: '10089',
        title: 'Plant Manager',
        at: makeDateAt(-1, 15, 45),
        decision: 'approved',
      },
      sparepartChecks: {
        stockCardUpdated: true,
        stockCardUpdatedAt: makeDateAt(-1, 16, 10),
        stockCardUpdatedBy: 'Rina Kusuma',
        gsCreated: true,
        gsCreatedAt: makeDateAt(-1, 16, 15),
        gsCreatedBy: 'Rina Kusuma',
      },
      items: [
        {
          id: 'it-7',
          productCode: 'OB-50108',
          productName: 'Bearing Pompa 6308-2RS',
          unit: 'pcs',
          quantity: 2,
          note: 'LK: 00181/V/026 — Overhaul pompa transfer #2',
        },
        {
          id: 'it-8',
          productCode: 'OB-50210',
          productName: 'Mechanical Seal 40mm',
          unit: 'set',
          quantity: 1,
          note: 'Seal bocor halus',
        },
      ],
    },
    {
      id: 'mro-v3-5',
      mroNumber: '00005',
      type: 'kimia',
      department: 'Produksi',
      opco: OPCO_NAME,
      title: 'Pengambilan Bahan Kimia',
      requestedAt: makeDateAt(0, 2, 15),
      createdAt: makeDateAt(0, 2, 15),
      requesterUsername: 'operator',
      requesterName: 'Andi Pratama',
      requesterNpp: '10421',
      requesterTitle: 'Leader / SPV Produksi',
      status: 'Disetujui Plant Manager',
      approverAction: {
        name: 'Hendra Wijaya',
        npp: '10089',
        title: 'Plant Manager',
        at: makeDateAt(0, 7, 10),
        decision: 'approved',
      },
      items: [
        {
          id: 'it-9',
          productCode: 'CHM-004',
          productName: 'PAC',
          unit: 'kg',
          quantity: 125,
          note: 'Jam 02:15 — kekeruhan air baku 45 NTU',
        },
        {
          id: 'it-10',
          productCode: 'CHM-001',
          productName: 'Kapur Powder',
          unit: 'kg',
          quantity: 50,
          note: 'Penyesuaian pH intake 6.8',
        },
      ],
    },
    {
      id: 'mro-v3-6',
      mroNumber: '00006',
      type: 'kimia',
      department: 'Produksi',
      opco: OPCO_NAME,
      title: 'Pengambilan Bahan Kimia',
      requestedAt: makeDateAt(0, 6, 30),
      createdAt: makeDateAt(0, 6, 30),
      requesterUsername: 'operator',
      requesterName: 'Andi Pratama',
      requesterNpp: '10421',
      requesterTitle: 'Leader / SPV Produksi',
      status: 'Disetujui Plant Manager',
      approverAction: {
        name: 'Hendra Wijaya',
        npp: '10089',
        title: 'Plant Manager',
        at: makeDateAt(0, 7, 15),
        decision: 'approved',
      },
      items: [
        {
          id: 'it-11',
          productCode: 'CHM-004',
          productName: 'PAC',
          unit: 'kg',
          quantity: 100,
          note: 'Standby tangki dosing A jam 06:30',
        },
        {
          id: 'it-12',
          productCode: 'CHM-005',
          productName: 'Klorin',
          unit: 'kg',
          quantity: 35,
          note: 'Change over Cl2 / Al ko153',
        },
      ],
    },
    {
      id: 'mro-v3-7',
      mroNumber: '00007',
      type: 'sparepart',
      department: 'Maintenance',
      opco: OPCO_NAME,
      title: 'Pengambilan Material Gudang',
      requestedAt: makeDateAt(0, 9, 45),
      createdAt: makeDateAt(0, 9, 45),
      requesterUsername: 'teknisi',
      requesterName: 'Budi Santoso',
      requesterNpp: '10518',
      requesterTitle: 'Leader / SPV Maintenance',
      status: 'Disetujui Plant Manager',
      approverAction: {
        name: 'Hendra Wijaya',
        npp: '10089',
        title: 'Plant Manager',
        at: makeDateAt(0, 10, 10),
        decision: 'approved',
      },
      sparepartChecks: {
        stockCardUpdated: false,
        gsCreated: false,
      },
      items: [
        {
          id: 'it-13',
          productCode: 'OB-10280',
          productName: 'Impeller Pompa 269x197',
          unit: 'pcs',
          quantity: 1,
          note: 'Perbaikan pompa bright',
        },
        {
          id: 'it-14',
          productCode: 'OB-20112',
          productName: 'Mur & Baut M12',
          unit: 'pcs',
          quantity: 10,
          note: 'Pengikat casing pompa',
        },
        {
          id: 'it-15',
          productCode: 'OB-40025',
          productName: 'Sarung Tangan Kerja',
          unit: 'pcs',
          quantity: 6,
          note: 'APD tim mekanik',
        },
        {
          id: 'it-16',
          productCode: 'OB-40021',
          productName: 'Kain Majun',
          unit: 'kg',
          quantity: 2,
          note: 'Pembersihan area pompa 7.5 kW',
        },
        {
          id: 'it-17',
          productCode: 'OB-10444',
          productName: 'Strainer Y-Cylindrical',
          unit: 'pcs',
          quantity: 1,
          note: 'Kondisi strainer lama aus',
        },
      ],
    },
    {
      id: 'mro-v3-8',
      mroNumber: '00008',
      type: 'kimia',
      department: 'Produksi',
      opco: OPCO_NAME,
      title: 'Pengambilan Bahan Kimia',
      requestedAt: makeDateAt(0, 11, 45),
      createdAt: makeDateAt(0, 11, 45),
      requesterUsername: 'operator',
      requesterName: 'Andi Pratama',
      requesterNpp: '10421',
      requesterTitle: 'Leader / SPV Produksi',
      status: 'Menunggu Approval',
      items: [
        {
          id: 'it-18',
          productCode: 'CHM-008',
          productName: 'Polymer',
          unit: 'kg',
          quantity: 15,
          note: 'Penambahan koagulan bantu jam 11:45',
        },
        {
          id: 'it-19',
          productCode: 'CHM-001',
          productName: 'Kapur Powder',
          unit: 'kg',
          quantity: 25,
          note: 'Stabilisasi pH keluaran clarifier',
        },
      ],
    },
    {
      id: 'mro-v3-9',
      mroNumber: '00009',
      type: 'sparepart',
      department: 'Maintenance',
      opco: OPCO_NAME,
      title: 'Pengambilan Material Gudang',
      requestedAt: makeDateAt(0, 13, 15),
      createdAt: makeDateAt(0, 13, 15),
      requesterUsername: 'teknisi',
      requesterName: 'Budi Santoso',
      requesterNpp: '10518',
      requesterTitle: 'Leader / SPV Maintenance',
      status: 'Menunggu Approval',
      sparepartChecks: {
        stockCardUpdated: false,
        gsCreated: false,
      },
      items: [
        {
          id: 'it-20',
          productCode: 'OB-30510',
          productName: 'Selang Udara Festo 12',
          unit: 'meter',
          quantity: 2,
          note: 'LK: 00187/V/026 — Penggantian selang pecah kompresor booster 3',
        },
      ],
    },
  ];

  const gsDailyMap: Record<string, GsDailyStatus> = {
    [yesterdayDateStr]: {
      date: yesterdayDateStr,
      status: 'Sudah Input GS',
      updatedAt: makeDateAt(0, 8, 15),
      updatedBy: 'Rina Kusuma',
    },
    [eightDaysAgoStr]: {
      date: eightDaysAgoStr,
      status: 'Sudah Input GS',
      updatedAt: makeDateAt(-7, 8, 5),
      updatedBy: 'Rina Kusuma',
    },
  };

  const chemicalLogs: ChemicalStockLog[] = [
    {
      id: 'clog-1',
      chemicalCode: 'CHM-004',
      chemicalName: 'PAC',
      unit: 'kg',
      changeType: 'masuk',
      quantity: 1000,
      previousStock: 1375,
      newStock: 2375,
      note: 'Kedatangan PO Bahan Kimia PAC',
      actorName: 'Rina Kusuma',
      createdAt: makeDateAt(-1, 8, 0),
    },
    {
      id: 'clog-2',
      chemicalCode: 'CHM-004',
      chemicalName: 'PAC',
      unit: 'kg',
      changeType: 'keluar',
      quantity: 225,
      previousStock: 2375,
      newStock: 2150,
      mroNumber: '00005 / 00006',
      note: 'Pemakaian PAC Shift Malam & Pagi',
      actorName: 'Andi Pratama',
      createdAt: makeDateAt(0, 6, 30),
    },
  ];

  return {
    chemicals,
    chemicalLogs,
    sparepartMaster: INITIAL_SPAREPART_MASTER,
    mros,
    gsDailyMap,
  };
}
