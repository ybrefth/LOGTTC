import {
  ChemicalMaterial,
  ChemicalStockLog,
  GsDailyStatus,
  MroDocument,
  MroLineItem,
  MroStatus,
  SparepartMasterItem,
  UserAccount,
} from '../types/mro';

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
    description: 'Input pengambilan 1 bahan kimia per pembubuhan & lihat notifikasi revisi Logistik.',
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
    description: 'Buat MRO sparepart multi-item (Kode OB) & pantau notifikasi revisi Logistik.',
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
    description: 'Setujui/tolak MRO yang sudah dikirim Logistik, pantau stok kimia & laporan.',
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
    description: 'Cek & revisi langsung MRO, kirim ke Plant Manager, rekap GS, & stok kimia.',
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

function makeIsoLocal(year: number, monthIndex: number, day: number, hour: number, minute: number): string {
  return new Date(year, monthIndex, day, hour, minute, 0, 0).toISOString();
}

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

interface ChemTemplate {
  chemicalCode: string;
  productName: string;
  unit: string;
  quantities: number[];
  productNumbers: string[];
  notes: string[];
}

const CHEM_TEMPLATES: ChemTemplate[] = [
  {
    chemicalCode: 'CHM-004',
    productName: 'PAC',
    unit: 'kg',
    quantities: [125, 150, 175, 100],
    productNumbers: ['PAC-24A', '', 'PAC-24B', ''],
    notes: ['Pembubuhan bak koagulasi', 'Dosing clarifier air baku', 'Penambahan saat turbiditas naik'],
  },
  {
    chemicalCode: 'CHM-001',
    productName: 'Kapur Powder',
    unit: 'kg',
    quantities: [50, 75, 25, 100],
    productNumbers: ['D1-25', '', 'D1-28', 'D1-25'],
    notes: ['Kode karung kapur / penyesuaian pH', 'Pembubuhan tangki kapur', 'Stabilisasi pH intake'],
  },
  {
    chemicalCode: 'CHM-005',
    productName: 'Klorin',
    unit: 'kg',
    quantities: [30, 35, 25, 40],
    productNumbers: ['CL2-4237', '', 'CL2-4240', ''],
    notes: ['Change over Cl2 / Al ko153', 'Desinfeksi bak reservoir', 'Kontrol sisa klorin outlet'],
  },
  {
    chemicalCode: 'CHM-002',
    productName: 'PAS',
    unit: 'kg',
    quantities: [60, 80, 75, 90],
    productNumbers: ['PAS-03', '', 'PAS-07', ''],
    notes: ['Pembubuhan koagulan air baku', 'Dosing jalur B', 'Penyesuaian flokulasi'],
  },
  {
    chemicalCode: 'CHM-003',
    productName: 'Purefloc',
    unit: 'kg',
    quantities: [40, 50, 35, 60],
    productNumbers: ['', 'PF-12', '', 'PF-14'],
    notes: ['Pembubuhan clarifier unit 2', 'Pengendapan lumpur bak 1', 'Dosing rutin shift'],
  },
  {
    chemicalCode: 'CHM-006',
    productName: 'Kaporit',
    unit: 'kg',
    quantities: [15, 20, 25, 30],
    productNumbers: ['KPT-104', '', 'KPT-108', ''],
    notes: ['Backwash filter pasir cepat', 'Desinfeksi bak penampung', 'Standby klorinasi'],
  },
  {
    chemicalCode: 'CHM-007',
    productName: 'Caustic Soda',
    unit: 'kg',
    quantities: [30, 40, 25, 50],
    productNumbers: ['', 'CS-09', '', 'CS-11'],
    notes: ['Kontrol alkalinitas air bersih', 'Koreksi pH keluaran filter', 'Dosing tangki soda'],
  },
  {
    chemicalCode: 'CHM-008',
    productName: 'Polymer',
    unit: 'kg',
    quantities: [10, 15, 12, 20],
    productNumbers: ['POL-09', '', 'POL-12', ''],
    notes: ['Koagulan bantu clarifier', 'Pembubuhan unit dewatering', 'Optimasi pembentukan flok'],
  },
];

const SPECIFIC_TIMES: [number, number][] = [
  [4, 15],
  [7, 15],
  [9, 30],
  [11, 45],
  [13, 40],
  [16, 5],
  [18, 37],
  [21, 10],
  [22, 58],
];

const SPAREPART_BUNDLES: Omit<MroLineItem, 'id'>[][] = [
  [
    {
      productCode: 'OB-50108',
      productName: 'Bearing Pompa 6308-2RS',
      unit: 'pcs',
      quantity: 2,
      note: 'LK: 00181 — Overhaul pompa transfer #2',
    },
    {
      productCode: 'OB-50210',
      productName: 'Mechanical Seal 40mm',
      unit: 'set',
      quantity: 1,
      note: 'Penggantian seal bocor halus',
    },
  ],
  [
    {
      productCode: 'OB-10280',
      productName: 'Impeller Pompa 269x197',
      unit: 'pcs',
      quantity: 1,
      note: 'Perbaikan pompa bright 7.5 kW',
    },
    {
      productCode: 'OB-20112',
      productName: 'Mur & Baut M12',
      unit: 'pcs',
      quantity: 10,
      note: 'Pengikat casing pompa',
    },
    {
      productCode: 'OB-40025',
      productName: 'Sarung Tangan Kerja',
      unit: 'pcs',
      quantity: 6,
      note: 'APD tim mekanik',
    },
    {
      productCode: 'OB-40021',
      productName: 'Kain Majun',
      unit: 'kg',
      quantity: 2,
      note: 'Pembersihan area pompa',
    },
    {
      productCode: 'OB-10444',
      productName: 'Strainer Y-Cylindrical',
      unit: 'pcs',
      quantity: 1,
      note: 'Kondisi strainer lama aus',
    },
  ],
  [
    {
      productCode: 'OB-30510',
      productName: 'Selang Udara Festo 12',
      unit: 'meter',
      quantity: 4,
      note: 'LK: 00187 — Penggantian selang pecah kompresor booster 3',
    },
    {
      productCode: 'OB-20112',
      productName: 'Mur & Baut M12',
      unit: 'pcs',
      quantity: 8,
      note: 'Klem dudukan pipa udara',
    },
  ],
];

export function buildSeedData(): {
  chemicals: ChemicalMaterial[];
  chemicalLogs: ChemicalStockLog[];
  sparepartMaster: SparepartMasterItem[];
  mros: MroDocument[];
  gsDailyMap: Record<string, GsDailyStatus>;
} {
  const nowIso = new Date().toISOString();
  const chemicals = buildSeedChemicals(nowIso);
  const rawDocs: Omit<MroDocument, 'mroNumber'>[] = [];
  const gsDailyMap: Record<string, GsDailyStatus> = {};

  // Generate complete daily records for ALL days in November 2026 (1-30) and December 2026 (1-31)
  const monthsToSeed = [
    { year: 2026, monthIndex: 10, days: 30 }, // November 2026
    { year: 2026, monthIndex: 11, days: 31 }, // December 2026
  ];

  let eventIdx = 0;

  for (const { year, monthIndex, days } of monthsToSeed) {
    for (let day = 1; day <= days; day++) {
      const dateKey = `${year}-${pad2(monthIndex + 1)}-${pad2(day)}`;
      const isNov = monthIndex === 10;
      const isDecCompleted = monthIndex === 11 && day <= 14;
      const isDec15 = monthIndex === 11 && day === 15;
      const isDec16 = monthIndex === 11 && day === 16;

      // Mark GS done for Nov 1-30 and Dec 1-14
      if (isNov || isDecCompleted) {
        gsDailyMap[dateKey] = {
          date: dateKey,
          status: 'Sudah Input GS',
          updatedAt: makeIsoLocal(year, monthIndex, Math.min(day + 1, days), 8, 10),
          updatedBy: 'Rina Kusuma',
        };
      }

      // 2 chemical dosing MROs per day (each MRO strictly 1 chemical item)
      for (let slot = 0; slot < 2; slot++) {
        const tpl = CHEM_TEMPLATES[(eventIdx + slot * 3) % CHEM_TEMPLATES.length];
        const [hour, minute] = SPECIFIC_TIMES[(eventIdx + slot * 4) % SPECIFIC_TIMES.length];
        const qty = tpl.quantities[(day + slot) % tpl.quantities.length];
        const prodNo = tpl.productNumbers[(day + slot) % tpl.productNumbers.length];
        const noteText = tpl.notes[(day + slot) % tpl.notes.length];

        // Determine realistic status
        let status: MroStatus = 'Disetujui Plant Manager';
        if (isDec15 && slot === 1) {
          status = 'Menunggu Approval';
        } else if (isDec16 && slot === 0) {
          status = 'Menunggu Approval';
        } else if (isDec16 && slot === 1) {
          status = 'Diperiksa Logistik';
        }

        // Override Dec 16 slot 1 to showcase exact Kapur Powder 18:37 D1-25 example
        const isKapurExample = isDec16 && slot === 1;
        const finalHour = isKapurExample ? 18 : hour;
        const finalMin = isKapurExample ? 37 : minute;
        const finalChemCode = isKapurExample ? 'CHM-001' : tpl.chemicalCode;
        const finalChemName = isKapurExample ? 'Kapur Powder' : tpl.productName;
        const finalProdNo = isKapurExample ? 'D1-25' : prodNo;
        const finalQty = isKapurExample ? 50 : qty;
        const finalNote = isKapurExample
          ? 'Pembubuhan jam 18.37 — kode karung kapur'
          : `${noteText} (${pad2(finalHour)}.${pad2(finalMin)})`;

        const requestedIso = makeIsoLocal(year, monthIndex, day, finalHour, finalMin);

        // Showcase Logistik revision + unread notification on Dec 15 slot 1
        const hasLogistikRevision = isDec15 && slot === 1;

        rawDocs.push({
          id: `mro-seed-${dateKey}-c${slot}`,
          type: 'kimia',
          department: 'Produksi',
          opco: OPCO_NAME,
          title: 'Pengambilan Bahan Kimia',
          requestedAt: requestedIso,
          createdAt: requestedIso,
          requesterUsername: 'operator',
          requesterName: 'Andi Pratama',
          requesterNpp: '10421',
          requesterTitle: 'Leader / SPV Produksi',
          status,
          sentToPmAt:
            status === 'Menunggu Approval' || status === 'Disetujui Plant Manager'
              ? makeIsoLocal(year, monthIndex, day, Math.min(finalHour + 1, 23), 5)
              : undefined,
          sentToPmBy:
            status === 'Menunggu Approval' || status === 'Disetujui Plant Manager'
              ? 'Rina Kusuma'
              : undefined,
          approverAction:
            status === 'Disetujui Plant Manager'
              ? {
                  name: 'Hendra Wijaya',
                  npp: '10089',
                  title: 'Plant Manager',
                  at: makeIsoLocal(year, monthIndex, day, Math.min(finalHour + 2, 23), 20),
                  decision: 'approved',
                }
              : undefined,
          revisionHistory: hasLogistikRevision
            ? [
                {
                  id: `rev-seed-${dateKey}`,
                  at: makeIsoLocal(year, monthIndex, day, 19, 15),
                  byName: 'Rina Kusuma',
                  byRole: 'Logistik / Gudang',
                  actionType: 'revised',
                  note: 'Penyesuaian qty aktual timbang karung dari 150 kg menjadi 125 kg',
                  changesSummary: `${finalChemName}: 150 kg → ${finalQty} kg`,
                },
              ]
            : undefined,
          logisticsChangeNotice: hasLogistikRevision
            ? {
                id: `notice-seed-${dateKey}`,
                at: makeIsoLocal(year, monthIndex, day, 19, 15),
                byName: 'Rina Kusuma',
                reason: 'Penyesuaian qty aktual timbang karung dari 150 kg menjadi 125 kg',
                summary: `${finalChemName}: 150 kg → ${finalQty} kg`,
                seenByRequester: false,
              }
            : undefined,
          items: [
            {
              id: `it-seed-${dateKey}-c${slot}`,
              chemicalCode: finalChemCode,
              productCode: finalProdNo,
              productName: finalChemName,
              unit: tpl.unit,
              quantity: finalQty,
              note: finalNote,
            },
          ],
        });

        eventIdx += 1;
      }

      // Add Sparepart MROs periodically across Nov & Dec (every 3 days + Dec 15 & Dec 16)
      const includeSparepart = day % 4 === 0 || isDec15 || isDec16;
      if (includeSparepart) {
        const bundle = SPAREPART_BUNDLES[(day + monthIndex) % SPAREPART_BUNDLES.length];
        const requestedIso = makeIsoLocal(year, monthIndex, day, 10, 20);

        let spStatus: MroStatus = 'Disetujui Plant Manager';
        if (isDec15) spStatus = 'Menunggu Approval';
        if (isDec16) spStatus = 'Diperiksa Logistik';

        const checksDone = spStatus === 'Disetujui Plant Manager';
        const hasSpRevision = isDec15;

        rawDocs.push({
          id: `mro-seed-${dateKey}-sp`,
          type: 'sparepart',
          department: 'Maintenance',
          opco: OPCO_NAME,
          title: 'Pengambilan Material Gudang',
          requestedAt: requestedIso,
          createdAt: requestedIso,
          requesterUsername: 'teknisi',
          requesterName: 'Budi Santoso',
          requesterNpp: '10518',
          requesterTitle: 'Leader / SPV Maintenance',
          status: spStatus,
          sentToPmAt:
            spStatus === 'Menunggu Approval' || spStatus === 'Disetujui Plant Manager'
              ? makeIsoLocal(year, monthIndex, day, 11, 15)
              : undefined,
          sentToPmBy:
            spStatus === 'Menunggu Approval' || spStatus === 'Disetujui Plant Manager'
              ? 'Rina Kusuma'
              : undefined,
          approverAction:
            spStatus === 'Disetujui Plant Manager'
              ? {
                  name: 'Hendra Wijaya',
                  npp: '10089',
                  title: 'Plant Manager',
                  at: makeIsoLocal(year, monthIndex, day, 14, 0),
                  decision: 'approved',
                }
              : undefined,
          revisionHistory: hasSpRevision
            ? [
                {
                  id: `rev-seed-sp-${dateKey}`,
                  at: makeIsoLocal(year, monthIndex, day, 11, 10),
                  byName: 'Rina Kusuma',
                  byRole: 'Logistik / Gudang',
                  actionType: 'revised',
                  note: 'Lengkapi Kode OB-30510 untuk Selang Udara Festo 12 sebelum kirim ke PM',
                  changesSummary: 'Penyesuaian Kode OB & qty material',
                },
              ]
            : undefined,
          logisticsChangeNotice: hasSpRevision
            ? {
                id: `notice-seed-sp-${dateKey}`,
                at: makeIsoLocal(year, monthIndex, day, 11, 10),
                byName: 'Rina Kusuma',
                reason: 'Lengkapi Kode OB-30510 untuk Selang Udara Festo 12 sebelum kirim ke PM',
                summary: 'Kode OB disesuaikan oleh Logistik',
                seenByRequester: false,
              }
            : undefined,
          sparepartChecks: {
            stockCardUpdated: checksDone,
            stockCardUpdatedAt: checksDone ? makeIsoLocal(year, monthIndex, day, 15, 0) : undefined,
            stockCardUpdatedBy: checksDone ? 'Rina Kusuma' : undefined,
            gsCreated: checksDone,
            gsCreatedAt: checksDone ? makeIsoLocal(year, monthIndex, day, 15, 10) : undefined,
            gsCreatedBy: checksDone ? 'Rina Kusuma' : undefined,
          },
          items: bundle.map((it, idx) => ({
            ...it,
            id: `it-seed-${dateKey}-sp-${idx}`,
          })),
        });
      }
    }
  }

  // Assign sequential 5-digit MRO numbers chronologically from 00001
  rawDocs.sort(
    (a, b) => new Date(a.requestedAt).getTime() - new Date(b.requestedAt).getTime()
  );

  const mros: MroDocument[] = rawDocs.map((doc, idx) => ({
    ...doc,
    mroNumber: String(idx + 1).padStart(5, '0'),
  }));

  // Reverse so newest appears first by default in lists
  mros.reverse();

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
      createdAt: makeIsoLocal(2026, 11, 15, 8, 0),
    },
    {
      id: 'clog-2',
      chemicalCode: 'CHM-001',
      chemicalName: 'Kapur Powder',
      unit: 'kg',
      changeType: 'keluar',
      quantity: 50,
      previousStock: 1900,
      newStock: 1850,
      note: 'Pembubuhan jam 18.37 — kode karung D1-25',
      actorName: 'Andi Pratama',
      createdAt: makeIsoLocal(2026, 11, 16, 18, 37),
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
