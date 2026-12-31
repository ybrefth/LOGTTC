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
    { id: 'mat-chm-001', code: 'CHM-001', name: 'PAC', unit: 'kg', stock: 2150, minStock: 600, updatedAt: nowIso },
    { id: 'mat-chm-002', code: 'CHM-002', name: 'PAS N240', unit: 'kg', stock: 1480, minStock: 400, updatedAt: nowIso },
    { id: 'mat-chm-003', code: 'CHM-003', name: 'CKM Polymer', unit: 'kg', stock: 320, minStock: 100, updatedAt: nowIso },
    { id: 'mat-chm-004', code: 'CHM-004', name: 'Caustic Soda', unit: 'kg', stock: 850, minStock: 250, updatedAt: nowIso },
    { id: 'mat-chm-005', code: 'CHM-005', name: 'Kaporit', unit: 'kg', stock: 480, minStock: 150, updatedAt: nowIso },
    { id: 'mat-chm-006', code: 'CHM-006', name: 'Polyquat', unit: 'kg', stock: 420, minStock: 120, updatedAt: nowIso },
    { id: 'mat-chm-007', code: 'CHM-007', name: 'Purefloc', unit: 'kg', stock: 940, minStock: 250, updatedAt: nowIso },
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

const PAS_TEMPLATE: ChemTemplate = {
  chemicalCode: 'CHM-002',
  productName: 'PAS N240',
  unit: 'kg',
  quantities: [50, 75, 100, 60],
  productNumbers: ['PAS-240A', '', 'PAS-240B', ''],
  notes: [],
};

const OTHER_CHEM_TEMPLATES: ChemTemplate[] = [
  {
    chemicalCode: 'CHM-001',
    productName: 'PAC',
    unit: 'kg',
    quantities: [125, 150, 175, 100],
    productNumbers: ['PAC-24A', '', 'PAC-24B', ''],
    notes: ['Pembubuhan bak koagulasi', 'Dosing clarifier air baku', 'Penambahan saat turbiditas naik'],
  },
  {
    chemicalCode: 'CHM-003',
    productName: 'CKM Polymer',
    unit: 'kg',
    quantities: [10, 15, 12, 20],
    productNumbers: ['CKM-09', '', 'CKM-12', ''],
    notes: ['Koagulan bantu clarifier', 'Pembubuhan unit dewatering', 'Optimasi pembentukan flok'],
  },
  {
    chemicalCode: 'CHM-004',
    productName: 'Caustic Soda',
    unit: 'kg',
    quantities: [30, 40, 25, 50],
    productNumbers: ['', 'CS-09', '', 'CS-11'],
    notes: ['Kontrol alkalinitas air bersih', 'Koreksi pH keluaran filter', 'Dosing tangki soda'],
  },
  {
    chemicalCode: 'CHM-005',
    productName: 'Kaporit',
    unit: 'kg',
    quantities: [15, 20, 25, 30],
    productNumbers: ['KPT-104', '', 'KPT-108', ''],
    notes: ['Backwash filter pasir cepat', 'Desinfeksi bak penampung', 'Standby klorinasi'],
  },
  {
    chemicalCode: 'CHM-006',
    productName: 'Polyquat',
    unit: 'kg',
    quantities: [20, 25, 30, 15],
    productNumbers: ['', 'PQ-04', '', 'PQ-08'],
    notes: ['Kontrol alga bak reservoir', 'Dosing tambahan intake', 'Pembubuhan rutin shift'],
  },
  {
    chemicalCode: 'CHM-007',
    productName: 'Purefloc',
    unit: 'kg',
    quantities: [40, 50, 35, 60],
    productNumbers: ['', 'PF-12', '', 'PF-14'],
    notes: ['Pembubuhan clarifier unit 2', 'Pengendapan lumpur bak 1', 'Dosing rutin shift'],
  },
];

const PAS_TIMES: [number, number][] = [
  [6, 15],
  [13, 40],
  [19, 25],
];

const OTHER_CHEM_TIMES: [number, number][] = [
  [9, 10],
  [16, 5],
  [21, 15],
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

  // Generate MROs strictly from 1 November 2026 to 31 December 2026
  const monthsToSeed = [
    { year: 2026, monthIndex: 10, days: 30 }, // November 2026 (1-30)
    { year: 2026, monthIndex: 11, days: 31 }, // December 2026 (1-31)
  ];

  let otherIdx = 0;

  for (const { year, monthIndex, days } of monthsToSeed) {
    for (let day = 1; day <= days; day++) {
      const dateKey = `${year}-${pad2(monthIndex + 1)}-${pad2(day)}`;
      const isNov = monthIndex === 10;
      const isDecCompleted = monthIndex === 11 && day <= 27;
      const isDec28 = monthIndex === 11 && day === 28;
      const isDec29 = monthIndex === 11 && day === 29;
      const isDec30 = monthIndex === 11 && day === 30;
      const isDec31 = monthIndex === 11 && day === 31;

      // Mark GS done for Nov 1-30 and Dec 1-27
      if (isNov || isDecCompleted) {
        const nextDay = day < days ? day + 1 : day;
        gsDailyMap[dateKey] = {
          date: dateKey,
          status: 'Sudah Input GS',
          updatedAt: makeIsoLocal(year, monthIndex, nextDay, 8, 10),
          updatedBy: 'Rina Kusuma',
        };
      }

      // 2-3x pembubuhan PAS N240 per day (each MRO = 1 chemical item)
      const pasCount = day % 2 === 0 ? 3 : 2;
      for (let slot = 0; slot < pasCount; slot++) {
        const [hour, minute] = PAS_TIMES[slot];
        const qty = PAS_TEMPLATE.quantities[(day + slot) % PAS_TEMPLATE.quantities.length];
        const prodNo =
          PAS_TEMPLATE.productNumbers[(day + slot) % PAS_TEMPLATE.productNumbers.length];
        const requestedIso = makeIsoLocal(year, monthIndex, day, hour, minute);

        let status: MroStatus = 'Disetujui Plant Manager';
        if (isDec28 && slot === pasCount - 1) status = 'Menunggu Approval';
        if (isDec29 && slot >= 1) status = 'Menunggu Approval';
        if (isDec30 && slot === 1) status = 'Menunggu Approval';
        if (isDec30 && slot === 2) status = 'Diperiksa Logistik';
        if (isDec31 && slot === 0) status = 'Menunggu Approval';
        if (isDec31 && slot >= 1) status = 'Diperiksa Logistik';

        const hasLogistikRevision = isDec29 && slot === 1;
        const sentToPm =
          status === 'Menunggu Approval' || status === 'Disetujui Plant Manager';

        rawDocs.push({
          id: `mro-seed-${dateKey}-pas-${slot}`,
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
          sentToPmAt: sentToPm
            ? makeIsoLocal(year, monthIndex, day, Math.min(hour + 1, 23), 5)
            : undefined,
          sentToPmBy: sentToPm ? 'Rina Kusuma' : undefined,
          approverAction:
            status === 'Disetujui Plant Manager'
              ? {
                  name: 'Hendra Wijaya',
                  npp: '10089',
                  title: 'Plant Manager',
                  at: makeIsoLocal(year, monthIndex, day, Math.min(hour + 2, 23), 20),
                  decision: 'approved',
                }
              : undefined,
          revisionHistory: hasLogistikRevision
            ? [
                {
                  id: `rev-seed-${dateKey}`,
                  at: makeIsoLocal(year, monthIndex, day, 14, 15),
                  byName: 'Rina Kusuma',
                  byRole: 'Logistik / Gudang',
                  actionType: 'revised',
                  note: 'Penyesuaian qty aktual timbang karung PAS N240',
                  changesSummary: `PAS N240: 100 kg → ${qty} kg`,
                },
              ]
            : undefined,
          logisticsChangeNotice: hasLogistikRevision
            ? {
                id: `notice-seed-${dateKey}`,
                at: makeIsoLocal(year, monthIndex, day, 14, 15),
                byName: 'Rina Kusuma',
                reason: 'Penyesuaian qty aktual timbang karung PAS N240',
                summary: `PAS N240: 100 kg → ${qty} kg`,
                seenByRequester: false,
              }
            : undefined,
          items: [
            {
              id: `it-seed-${dateKey}-pas-${slot}`,
              chemicalCode: PAS_TEMPLATE.chemicalCode,
              productCode: prodNo,
              productName: PAS_TEMPLATE.productName,
              unit: PAS_TEMPLATE.unit,
              quantity: qty,
              note: `${pad2(hour)}.${pad2(minute)}`,
            },
          ],
        });
      }

      // 1 additional chemical pembubuhan per day rotating through the other 6 chemicals
      const tpl = OTHER_CHEM_TEMPLATES[otherIdx % OTHER_CHEM_TEMPLATES.length];
      const [otherHour, otherMin] = OTHER_CHEM_TIMES[otherIdx % OTHER_CHEM_TIMES.length];
      const otherQty = tpl.quantities[(day + otherIdx) % tpl.quantities.length];
      const otherProdNo = tpl.productNumbers[(day + otherIdx) % tpl.productNumbers.length];
      const otherNote = tpl.notes[(day + otherIdx) % tpl.notes.length];
      const otherIso = makeIsoLocal(year, monthIndex, day, otherHour, otherMin);

      let otherStatus: MroStatus = 'Disetujui Plant Manager';
      if (isDec30) otherStatus = 'Menunggu Approval';
      if (isDec31) otherStatus = 'Diperiksa Logistik';

      const otherSentToPm =
        otherStatus === 'Menunggu Approval' || otherStatus === 'Disetujui Plant Manager';

      rawDocs.push({
        id: `mro-seed-${dateKey}-other`,
        type: 'kimia',
        department: 'Produksi',
        opco: OPCO_NAME,
        title: 'Pengambilan Bahan Kimia',
        requestedAt: otherIso,
        createdAt: otherIso,
        requesterUsername: 'operator',
        requesterName: 'Andi Pratama',
        requesterNpp: '10421',
        requesterTitle: 'Leader / SPV Produksi',
        status: otherStatus,
        sentToPmAt: otherSentToPm
          ? makeIsoLocal(year, monthIndex, day, Math.min(otherHour + 1, 23), 10)
          : undefined,
        sentToPmBy: otherSentToPm ? 'Rina Kusuma' : undefined,
        approverAction:
          otherStatus === 'Disetujui Plant Manager'
            ? {
                name: 'Hendra Wijaya',
                npp: '10089',
                title: 'Plant Manager',
                at: makeIsoLocal(year, monthIndex, day, Math.min(otherHour + 2, 23), 25),
                decision: 'approved',
              }
            : undefined,
        items: [
          {
            id: `it-seed-${dateKey}-other`,
            chemicalCode: tpl.chemicalCode,
            productCode: otherProdNo,
            productName: tpl.productName,
            unit: tpl.unit,
            quantity: otherQty,
            note: `${otherNote} (${pad2(otherHour)}.${pad2(otherMin)})`,
          },
        ],
      });
      otherIdx += 1;

      // Periodic Sparepart MROs across Nov & Dec 2026
      const includeSparepart = day % 5 === 0 || isDec29 || isDec30;
      if (includeSparepart) {
        const bundle = SPAREPART_BUNDLES[(day + monthIndex) % SPAREPART_BUNDLES.length];
        const spIso = makeIsoLocal(year, monthIndex, day, 10, 20);

        let spStatus: MroStatus = 'Disetujui Plant Manager';
        if (isDec29) spStatus = 'Menunggu Approval';
        if (isDec30) spStatus = 'Diperiksa Logistik';

        const checksDone = spStatus === 'Disetujui Plant Manager';
        const hasSpRevision = isDec29;

        rawDocs.push({
          id: `mro-seed-${dateKey}-sp`,
          type: 'sparepart',
          department: 'Maintenance',
          opco: OPCO_NAME,
          title: 'Pengambilan Material Gudang',
          requestedAt: spIso,
          createdAt: spIso,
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
      chemicalCode: 'CHM-001',
      chemicalName: 'PAC',
      unit: 'kg',
      changeType: 'masuk',
      quantity: 1000,
      previousStock: 1150,
      newStock: 2150,
      note: 'Kedatangan PO Bahan Kimia PAC',
      actorName: 'Rina Kusuma',
      createdAt: makeIsoLocal(2026, 11, 28, 8, 0),
    },
    {
      id: 'clog-2',
      chemicalCode: 'CHM-002',
      chemicalName: 'PAS N240',
      unit: 'kg',
      changeType: 'keluar',
      quantity: 75,
      previousStock: 1555,
      newStock: 1480,
      note: '13.40',
      actorName: 'Andi Pratama',
      createdAt: makeIsoLocal(2026, 11, 30, 13, 40),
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
