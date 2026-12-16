export type UserRole = 'operator' | 'teknisi' | 'plantmanager' | 'logistik';

export interface UserAccount {
  username: string;
  password: string;
  name: string;
  npp: string;
  role: UserRole;
  roleLabel: string;
  department: 'Produksi' | 'Maintenance' | 'Operasional' | 'Logistik & Gudang';
  title: string;
  description: string;
}

export interface ChemicalMaterial {
  id: string;
  code: string;
  name: string;
  unit: string;
  stock: number;
  minStock: number;
  updatedAt: string;
}

export interface ChemicalStockLog {
  id: string;
  chemicalCode: string;
  chemicalName: string;
  unit: string;
  changeType: 'masuk' | 'keluar' | 'opname' | 'revisi';
  quantity: number;
  previousStock: number;
  newStock: number;
  mroNumber?: string;
  note: string;
  actorName: string;
  createdAt: string;
}

export interface SparepartMasterItem {
  id: string;
  kodeOb: string;
  name: string;
  unit: string;
}

export type MroType = 'kimia' | 'sparepart';

export type MroStatus =
  | 'Menunggu Approval'
  | 'Disetujui Plant Manager'
  | 'Perlu Revisi'
  | 'Ditolak';

export interface MroLineItem {
  id: string;
  productCode: string; // Search Key / Kode OB
  productName: string; // Material Description
  unit: string;
  quantity: number;
  note: string;
}

export interface ApproverAction {
  name: string;
  npp: string;
  title: string;
  at: string;
  decision: 'approved' | 'rejected';
  note?: string;
}

export interface RevisionEntry {
  id: string;
  at: string;
  byName: string;
  byRole: string;
  actionType: 'flagged' | 'revised';
  note: string;
}

export interface SparepartLogisticsChecks {
  stockCardUpdated: boolean;
  stockCardUpdatedAt?: string;
  stockCardUpdatedBy?: string;
  gsCreated: boolean;
  gsCreatedAt?: string;
  gsCreatedBy?: string;
}

export interface MroDocument {
  id: string;
  mroNumber: string; // 5-digit sequential: 00001, 00002, ...
  type: MroType;
  department: 'Produksi' | 'Maintenance';
  opco: string;
  costCenter?: string;
  title: string;
  requestedAt: string; // ISO string
  createdAt: string;
  requesterUsername: string;
  requesterName: string;
  requesterNpp: string;
  requesterTitle: string;
  items: MroLineItem[];
  status: MroStatus;
  approverAction?: ApproverAction;
  revisionNote?: string;
  revisionHistory?: RevisionEntry[];
  sparepartChecks?: SparepartLogisticsChecks;
}

export interface GsDailyStatus {
  date: string; // YYYY-MM-DD
  status: 'Belum Input GS' | 'Sudah Input GS';
  updatedAt?: string;
  updatedBy?: string;
}
