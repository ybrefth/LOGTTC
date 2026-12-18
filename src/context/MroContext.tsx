import React, { createContext, useContext, useEffect, useState } from 'react';
import { buildSeedData, DEMO_USERS, OPCO_NAME } from '../data/seedData';
import {
  ChemicalMaterial,
  ChemicalStockLog,
  GsDailyStatus,
  MroDocument,
  MroLineItem,
  MroType,
  SparepartMasterItem,
  UserAccount,
} from '../types/mro';
import { formatNumberId, generateNextMroNumber } from '../utils/formatters';

const STORAGE_KEYS = {
  user: 'moya_mro_v4_user',
  mros: 'moya_mro_v4_mros',
  gsDailyMap: 'moya_mro_v4_gs_daily',
  chemicals: 'moya_mro_v4_chemicals',
  chemicalLogs: 'moya_mro_v4_chemical_logs',
  sparepartMaster: 'moya_mro_v4_sparepart_master',
};

interface CreateMroInput {
  requestedAt: string;
  items: Omit<MroLineItem, 'id'>[];
}

interface ReviseMroInput {
  mroId: string;
  requestedAt: string;
  items: Omit<MroLineItem, 'id'>[];
  reason: string;
}

interface ActionResult {
  ok: boolean;
  message: string;
  data?: MroDocument;
}

interface MroContextValue {
  currentUser: UserAccount | null;
  chemicals: ChemicalMaterial[];
  chemicalLogs: ChemicalStockLog[];
  sparepartMaster: SparepartMasterItem[];
  mros: MroDocument[];
  gsDailyMap: Record<string, GsDailyStatus>;
  login: (username: string, password: string) => ActionResult;
  logout: () => void;
  createMro: (input: CreateMroInput) => ActionResult;
  reviseMro: (input: ReviseMroInput) => ActionResult;
  sendMroToPlantManager: (mroId: string) => ActionResult;
  acknowledgeLogisticsNotice: (mroId: string) => void;
  approveMro: (mroId: string, note?: string) => ActionResult;
  rejectMro: (mroId: string, note: string) => ActionResult;
  toggleDailyGsStatus: (date: string) => void;
  toggleSparepartCheck: (mroId: string, field: 'stockCardUpdated' | 'gsCreated') => void;
  updateChemicalStock: (
    chemicalId: string,
    mode: 'masuk' | 'opname',
    amount: number,
    note: string
  ) => ActionResult;
  addSparepartMaster: (item: Omit<SparepartMasterItem, 'id'>) => ActionResult;
  importSpareparts: (items: Omit<SparepartMasterItem, 'id'>[]) => ActionResult;
  resetDemoData: () => void;
}

const MroContext = createContext<MroContextValue | undefined>(undefined);

function loadJson<T>(key: string, fallback: () => T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback();
    return JSON.parse(raw) as T;
  } catch {
    return fallback();
  }
}

export function MroProvider({ children }: { children: React.ReactNode }) {
  const [seedCache] = useState(() => buildSeedData());

  const [currentUser, setCurrentUser] = useState<UserAccount | null>(() =>
    loadJson<UserAccount | null>(STORAGE_KEYS.user, () => null)
  );
  const [chemicals, setChemicals] = useState<ChemicalMaterial[]>(() =>
    loadJson<ChemicalMaterial[]>(STORAGE_KEYS.chemicals, () => seedCache.chemicals)
  );
  const [chemicalLogs, setChemicalLogs] = useState<ChemicalStockLog[]>(() =>
    loadJson<ChemicalStockLog[]>(STORAGE_KEYS.chemicalLogs, () => seedCache.chemicalLogs)
  );
  const [sparepartMaster, setSparepartMaster] = useState<SparepartMasterItem[]>(() =>
    loadJson<SparepartMasterItem[]>(
      STORAGE_KEYS.sparepartMaster,
      () => seedCache.sparepartMaster
    )
  );
  const [mros, setMros] = useState<MroDocument[]>(() =>
    loadJson<MroDocument[]>(STORAGE_KEYS.mros, () => seedCache.mros)
  );
  const [gsDailyMap, setGsDailyMap] = useState<Record<string, GsDailyStatus>>(() =>
    loadJson<Record<string, GsDailyStatus>>(
      STORAGE_KEYS.gsDailyMap,
      () => seedCache.gsDailyMap
    )
  );

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.user, JSON.stringify(currentUser));
  }, [currentUser]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.chemicals, JSON.stringify(chemicals));
  }, [chemicals]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.chemicalLogs, JSON.stringify(chemicalLogs));
  }, [chemicalLogs]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.sparepartMaster, JSON.stringify(sparepartMaster));
  }, [sparepartMaster]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.mros, JSON.stringify(mros));
  }, [mros]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.gsDailyMap, JSON.stringify(gsDailyMap));
  }, [gsDailyMap]);

  const resolveChemicalCode = (item: Pick<MroLineItem, 'chemicalCode' | 'productCode' | 'productName'>): string => {
    if (item.chemicalCode) return item.chemicalCode;
    const byCode = chemicals.find((c) => c.code === item.productCode);
    if (byCode) return byCode.code;
    const byName = chemicals.find(
      (c) => c.name.toLowerCase() === item.productName.trim().toLowerCase()
    );
    return byName?.code || '';
  };

  const login = (username: string, password: string): ActionResult => {
    const matched = DEMO_USERS.find(
      (u) =>
        u.username.toLowerCase() === username.trim().toLowerCase() &&
        u.password === password
    );
    if (!matched) {
      return { ok: false, message: 'Username atau password tidak sesuai.' };
    }
    setCurrentUser(matched);
    return { ok: true, message: `Masuk sebagai ${matched.roleLabel}` };
  };

  const logout = () => {
    setCurrentUser(null);
  };

  const applyChemicalDeltas = (
    deltas: Record<string, number>,
    changeType: 'keluar' | 'revisi',
    mroNumber: string,
    note: string,
    actorName: string
  ) => {
    const nowIso = new Date().toISOString();
    const newLogs: ChemicalStockLog[] = [];

    setChemicals((prev) =>
      prev.map((chem) => {
        const delta = deltas[chem.code];
        if (!delta) return chem;
        const nextStock = Math.max(0, Number((chem.stock + delta).toFixed(2)));
        newLogs.push({
          id: `clog-${Date.now()}-${chem.code}-${Math.random().toString(36).slice(2, 5)}`,
          chemicalCode: chem.code,
          chemicalName: chem.name,
          unit: chem.unit,
          changeType,
          quantity: Math.abs(Number(delta.toFixed(2))),
          previousStock: chem.stock,
          newStock: nextStock,
          mroNumber,
          note,
          actorName,
          createdAt: nowIso,
        });
        return { ...chem, stock: nextStock, updatedAt: nowIso };
      })
    );

    if (newLogs.length > 0) {
      setChemicalLogs((prev) => [...newLogs, ...prev]);
    }
  };

  const createMro = (input: CreateMroInput): ActionResult => {
    if (!currentUser) {
      return { ok: false, message: 'Sesi pengguna tidak ditemukan.' };
    }
    if (currentUser.role !== 'operator' && currentUser.role !== 'teknisi') {
      return { ok: false, message: 'Peran ini tidak membuat pengajuan MRO.' };
    }
    if (input.items.length === 0) {
      return { ok: false, message: 'Tambahkan minimal 1 item material.' };
    }

    const strictType: MroType = currentUser.role === 'operator' ? 'kimia' : 'sparepart';
    if (strictType === 'kimia' && input.items.length > 1) {
      return { ok: false, message: 'MRO Bahan Kimia hanya 1 bahan kimia per pengajuan.' };
    }

    const strictTitle =
      strictType === 'kimia'
        ? 'Pengambilan Bahan Kimia'
        : 'Pengambilan Material Gudang';
    const strictDepartment = strictType === 'kimia' ? 'Produksi' : 'Maintenance';

    const nowIso = new Date().toISOString();
    const requestedIso = new Date(input.requestedAt).toISOString();
    const mroNumber = generateNextMroNumber(mros);

    const newDoc: MroDocument = {
      id: `mro-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      mroNumber,
      type: strictType,
      department: strictDepartment,
      opco: OPCO_NAME,
      title: strictTitle,
      requestedAt: requestedIso,
      createdAt: nowIso,
      requesterUsername: currentUser.username,
      requesterName: currentUser.name,
      requesterNpp: currentUser.npp,
      requesterTitle: currentUser.title,
      items: input.items.map((item, idx) => ({
        ...item,
        id: `item-${Date.now()}-${idx}`,
      })),
      // Enters Logistik review gate first; cannot appear on Plant Manager until sent
      status: 'Diperiksa Logistik',
      sparepartChecks:
        strictType === 'sparepart'
          ? { stockCardUpdated: false, gsCreated: false }
          : undefined,
    };

    setMros((prev) => [newDoc, ...prev]);

    if (strictType === 'kimia') {
      const deltas: Record<string, number> = {};
      for (const item of newDoc.items) {
        const chemCode = resolveChemicalCode(item);
        if (chemCode) {
          deltas[chemCode] = (deltas[chemCode] || 0) - item.quantity;
        }
      }
      if (Object.keys(deltas).length > 0) {
        applyChemicalDeltas(
          deltas,
          'keluar',
          mroNumber,
          'Pemakaian bahan kimia (MRO baru)',
          currentUser.name
        );
      }
    }

    return {
      ok: true,
      message: `MRO #${mroNumber} diterbitkan & masuk ke pemeriksaan Logistik.`,
      data: newDoc,
    };
  };

  const reviseMro = (input: ReviseMroInput): ActionResult => {
    if (!currentUser) {
      return { ok: false, message: 'Sesi pengguna tidak ditemukan.' };
    }
    if (currentUser.role !== 'logistik') {
      return {
        ok: false,
        message: 'Revisi langsung isi MRO dilakukan oleh Logistik / Gudang.',
      };
    }

    const target = mros.find((m) => m.id === input.mroId);
    if (!target) {
      return { ok: false, message: 'Dokumen MRO tidak ditemukan.' };
    }
    if (target.status === 'Ditolak') {
      return { ok: false, message: 'MRO yang sudah ditolak tidak dapat direvisi.' };
    }
    if (input.items.length === 0) {
      return { ok: false, message: 'Minimal 1 item harus ada di dokumen MRO.' };
    }
    if (!input.reason.trim()) {
      return { ok: false, message: 'Catatan alasan revisi wajib diisi.' };
    }

    const nowIso = new Date().toISOString();
    const requestedIso = new Date(input.requestedAt).toISOString();

    if (target.type === 'kimia') {
      const oldMap: Record<string, number> = {};
      for (const it of target.items) {
        const chemCode = resolveChemicalCode(it);
        if (chemCode) {
          oldMap[chemCode] = (oldMap[chemCode] || 0) + it.quantity;
        }
      }
      const newMap: Record<string, number> = {};
      for (const it of input.items) {
        const chemCode = resolveChemicalCode(it);
        if (chemCode) {
          newMap[chemCode] = (newMap[chemCode] || 0) + it.quantity;
        }
      }
      const allCodes = new Set([...Object.keys(oldMap), ...Object.keys(newMap)]);
      const deltas: Record<string, number> = {};
      for (const code of allCodes) {
        const diff = (oldMap[code] || 0) - (newMap[code] || 0);
        if (diff !== 0) {
          deltas[code] = diff;
        }
      }
      if (Object.keys(deltas).length > 0) {
        applyChemicalDeltas(
          deltas,
          'revisi',
          target.mroNumber,
          `Revisi Logistik: ${input.reason.trim()}`,
          currentUser.name
        );
      }
    }

    const oldSummary = target.items
      .map(
        (it) =>
          `${it.productName}${it.productCode ? ` [${it.productCode}]` : ''} (${formatNumberId(
            it.quantity
          )} ${it.unit})`
      )
      .join(', ');
    const newSummary = input.items
      .map(
        (it) =>
          `${it.productName}${it.productCode ? ` [${it.productCode}]` : ''} (${formatNumberId(
            it.quantity
          )} ${it.unit})`
      )
      .join(', ');

    const changesSummary =
      oldSummary !== newSummary
        ? `${oldSummary} → ${newSummary}`
        : 'Pembaruan waktu / keterangan MRO';

    const nextItems: MroLineItem[] = input.items.map((item, idx) => ({
      ...item,
      id: `item-${Date.now()}-${idx}`,
    }));

    const historyEntry = {
      id: `rev-${Date.now()}`,
      at: nowIso,
      byName: currentUser.name,
      byRole: currentUser.roleLabel,
      actionType: 'revised' as const,
      note: input.reason.trim(),
      changesSummary,
    };

    const notice = {
      id: `notice-${Date.now()}`,
      at: nowIso,
      byName: currentUser.name,
      reason: input.reason.trim(),
      summary: changesSummary,
      seenByRequester: false,
    };

    setMros((prev) =>
      prev.map((m) =>
        m.id === input.mroId
          ? {
              ...m,
              requestedAt: requestedIso,
              items: nextItems,
              revisionHistory: [...(m.revisionHistory || []), historyEntry],
              logisticsChangeNotice: notice,
            }
          : m
      )
    );

    return {
      ok: true,
      message: `MRO #${target.mroNumber} direvisi Logistik & notifikasi dikirim ke ${target.department}.`,
    };
  };

  const sendMroToPlantManager = (mroId: string): ActionResult => {
    if (!currentUser || currentUser.role !== 'logistik') {
      return { ok: false, message: 'Hanya Logistik yang dapat mengirim MRO ke Plant Manager.' };
    }
    const target = mros.find((m) => m.id === mroId);
    if (!target) {
      return { ok: false, message: 'Dokumen MRO tidak ditemukan.' };
    }
    if (target.status !== 'Diperiksa Logistik') {
      return { ok: false, message: 'MRO ini sudah dikirim ke Plant Manager.' };
    }

    const nowIso = new Date().toISOString();
    setMros((prev) =>
      prev.map((m) =>
        m.id === mroId
          ? {
              ...m,
              status: 'Menunggu Approval',
              sentToPmAt: nowIso,
              sentToPmBy: currentUser.name,
            }
          : m
      )
    );

    return {
      ok: true,
      message: `MRO #${target.mroNumber} dikirim ke antrean Plant Manager.`,
    };
  };

  const acknowledgeLogisticsNotice = (mroId: string) => {
    setMros((prev) =>
      prev.map((m) =>
        m.id === mroId && m.logisticsChangeNotice
          ? {
              ...m,
              logisticsChangeNotice: {
                ...m.logisticsChangeNotice,
                seenByRequester: true,
              },
            }
          : m
      )
    );
  };

  const approveMro = (mroId: string, note?: string): ActionResult => {
    if (!currentUser || currentUser.role !== 'plantmanager') {
      return { ok: false, message: 'Hanya Plant Manager yang berwenang menyetujui MRO.' };
    }
    const target = mros.find((m) => m.id === mroId);
    if (!target) {
      return { ok: false, message: 'Dokumen MRO tidak ditemukan.' };
    }
    if (target.status !== 'Menunggu Approval') {
      return { ok: false, message: 'MRO belum dikirim oleh Logistik atau sudah diproses.' };
    }

    const nowIso = new Date().toISOString();
    setMros((prev) =>
      prev.map((m) =>
        m.id === mroId
          ? {
              ...m,
              status: 'Disetujui Plant Manager',
              approverAction: {
                name: currentUser.name,
                npp: currentUser.npp,
                title: currentUser.title,
                at: nowIso,
                decision: 'approved',
                note: note?.trim() || undefined,
              },
            }
          : m
      )
    );
    return { ok: true, message: `MRO #${target.mroNumber} telah disetujui.` };
  };

  const rejectMro = (mroId: string, note: string): ActionResult => {
    if (!currentUser || currentUser.role !== 'plantmanager') {
      return { ok: false, message: 'Hanya Plant Manager yang berwenang menolak MRO.' };
    }
    if (!note.trim()) {
      return { ok: false, message: 'Catatan alasan penolakan wajib diisi.' };
    }
    const target = mros.find((m) => m.id === mroId);
    if (!target) {
      return { ok: false, message: 'Dokumen MRO tidak ditemukan.' };
    }
    if (target.status !== 'Menunggu Approval') {
      return { ok: false, message: 'MRO belum dikirim oleh Logistik atau sudah diproses.' };
    }

    if (target.type === 'kimia') {
      const deltas: Record<string, number> = {};
      for (const it of target.items) {
        const chemCode = resolveChemicalCode(it);
        if (chemCode) {
          deltas[chemCode] = (deltas[chemCode] || 0) + it.quantity;
        }
      }
      if (Object.keys(deltas).length > 0) {
        applyChemicalDeltas(
          deltas,
          'revisi',
          target.mroNumber,
          `Pengembalian stok karena MRO #${target.mroNumber} ditolak`,
          currentUser.name
        );
      }
    }

    const nowIso = new Date().toISOString();
    setMros((prev) =>
      prev.map((m) =>
        m.id === mroId
          ? {
              ...m,
              status: 'Ditolak',
              approverAction: {
                name: currentUser.name,
                npp: currentUser.npp,
                title: currentUser.title,
                at: nowIso,
                decision: 'rejected',
                note: note.trim(),
              },
            }
          : m
      )
    );
    return { ok: true, message: `MRO #${target.mroNumber} ditolak.` };
  };

  const toggleDailyGsStatus = (date: string) => {
    const nowIso = new Date().toISOString();
    setGsDailyMap((prev) => {
      const existing = prev[date];
      const nextStatus =
        existing?.status === 'Sudah Input GS' ? 'Belum Input GS' : 'Sudah Input GS';
      return {
        ...prev,
        [date]: {
          date,
          status: nextStatus,
          updatedAt: nowIso,
          updatedBy: currentUser?.name || 'Logistik',
        },
      };
    });
  };

  const toggleSparepartCheck = (
    mroId: string,
    field: 'stockCardUpdated' | 'gsCreated'
  ) => {
    const nowIso = new Date().toISOString();
    const actor = currentUser?.name || 'Logistik';

    setMros((prev) =>
      prev.map((m) => {
        if (m.id !== mroId) return m;
        const currentChecks = m.sparepartChecks || {
          stockCardUpdated: false,
          gsCreated: false,
        };
        const nextVal = !currentChecks[field];
        if (field === 'stockCardUpdated') {
          return {
            ...m,
            sparepartChecks: {
              ...currentChecks,
              stockCardUpdated: nextVal,
              stockCardUpdatedAt: nextVal ? nowIso : undefined,
              stockCardUpdatedBy: nextVal ? actor : undefined,
            },
          };
        }
        return {
          ...m,
          sparepartChecks: {
            ...currentChecks,
            gsCreated: nextVal,
            gsCreatedAt: nextVal ? nowIso : undefined,
            gsCreatedBy: nextVal ? actor : undefined,
          },
        };
      })
    );
  };

  const updateChemicalStock = (
    chemicalId: string,
    mode: 'masuk' | 'opname',
    amount: number,
    note: string
  ): ActionResult => {
    if (!currentUser || currentUser.role !== 'logistik') {
      return { ok: false, message: 'Hanya Logistik yang dapat memperbarui stok bahan kimia.' };
    }
    if (!Number.isFinite(amount) || amount < 0) {
      return { ok: false, message: 'Nilai stok tidak valid.' };
    }
    if (mode === 'masuk' && amount <= 0) {
      return { ok: false, message: 'Jumlah stok masuk harus lebih dari 0.' };
    }
    const target = chemicals.find((c) => c.id === chemicalId);
    if (!target) {
      return { ok: false, message: 'Bahan kimia tidak ditemukan.' };
    }

    const nowIso = new Date().toISOString();
    const prevStock = target.stock;
    const nextStock =
      mode === 'masuk' ? Number((prevStock + amount).toFixed(2)) : Number(amount.toFixed(2));
    const diffQty = Math.abs(Number((nextStock - prevStock).toFixed(2)));

    setChemicals((prev) =>
      prev.map((c) =>
        c.id === chemicalId ? { ...c, stock: nextStock, updatedAt: nowIso } : c
      )
    );

    setChemicalLogs((prev) => [
      {
        id: `clog-${Date.now()}`,
        chemicalCode: target.code,
        chemicalName: target.name,
        unit: target.unit,
        changeType: mode,
        quantity: mode === 'masuk' ? amount : diffQty,
        previousStock: prevStock,
        newStock: nextStock,
        note:
          note.trim() ||
          (mode === 'masuk' ? 'Penerimaan stok masuk gudang' : 'Penyesuaian sisa stok harian'),
        actorName: currentUser.name,
        createdAt: nowIso,
      },
      ...prev,
    ]);

    return {
      ok: true,
      message: `Stok ${target.name} diperbarui menjadi ${nextStock} ${target.unit}.`,
    };
  };

  const addSparepartMaster = (item: Omit<SparepartMasterItem, 'id'>): ActionResult => {
    const cleanName = item.name.trim();
    const cleanKode = item.kodeOb.trim() || '-';
    const cleanUnit = item.unit.trim() || 'pcs';
    if (!cleanName) {
      return { ok: false, message: 'Nama barang wajib diisi.' };
    }

    const exists = sparepartMaster.some(
      (s) =>
        s.name.toLowerCase() === cleanName.toLowerCase() &&
        s.kodeOb.toLowerCase() === cleanKode.toLowerCase()
    );
    if (exists) {
      return { ok: false, message: 'Item sparepart dengan Kode OB tersebut sudah ada.' };
    }

    setSparepartMaster((prev) => [
      ...prev,
      {
        id: `sp-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        kodeOb: cleanKode,
        name: cleanName,
        unit: cleanUnit,
      },
    ]);
    return { ok: true, message: `${cleanName} (${cleanKode}) ditambahkan ke Master Sparepart.` };
  };

  const importSpareparts = (items: Omit<SparepartMasterItem, 'id'>[]): ActionResult => {
    if (items.length === 0) {
      return { ok: false, message: 'Tidak ada baris valid yang ditemukan dalam file Excel.' };
    }

    let addedCount = 0;
    let updatedCount = 0;

    setSparepartMaster((prev) => {
      const next = [...prev];
      for (const incoming of items) {
        const cleanName = incoming.name.trim();
        const cleanKode = incoming.kodeOb.trim() || '-';
        const cleanUnit = incoming.unit.trim() || 'pcs';
        if (!cleanName) continue;

        const existingIdx = next.findIndex(
          (s) =>
            (cleanKode !== '-' && s.kodeOb.toLowerCase() === cleanKode.toLowerCase()) ||
            s.name.toLowerCase() === cleanName.toLowerCase()
        );

        if (existingIdx >= 0) {
          next[existingIdx] = {
            ...next[existingIdx],
            kodeOb: cleanKode,
            name: cleanName,
            unit: cleanUnit,
          };
          updatedCount += 1;
        } else {
          next.push({
            id: `sp-${Date.now()}-${addedCount}-${Math.random().toString(36).slice(2, 5)}`,
            kodeOb: cleanKode,
            name: cleanName,
            unit: cleanUnit,
          });
          addedCount += 1;
        }
      }
      return next;
    });

    return {
      ok: true,
      message: `Import berhasil: ${addedCount} item baru, ${updatedCount} item diperbarui.`,
    };
  };

  const resetDemoData = () => {
    const fresh = buildSeedData();
    setChemicals(fresh.chemicals);
    setChemicalLogs(fresh.chemicalLogs);
    setSparepartMaster(fresh.sparepartMaster);
    setMros(fresh.mros);
    setGsDailyMap(fresh.gsDailyMap);
  };

  return (
    <MroContext.Provider
      value={{
        currentUser,
        chemicals,
        chemicalLogs,
        sparepartMaster,
        mros,
        gsDailyMap,
        login,
        logout,
        createMro,
        reviseMro,
        sendMroToPlantManager,
        acknowledgeLogisticsNotice,
        approveMro,
        rejectMro,
        toggleDailyGsStatus,
        toggleSparepartCheck,
        updateChemicalStock,
        addSparepartMaster,
        importSpareparts,
        resetDemoData,
      }}
    >
      {children}
    </MroContext.Provider>
  );
}

export function useMro() {
  const ctx = useContext(MroContext);
  if (!ctx) {
    throw new Error('useMro must be used inside MroProvider');
  }
  return ctx;
}
