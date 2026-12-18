import { CheckCircle2, ClipboardCheck, Clock, XCircle } from 'lucide-react';
import { MroStatus } from '../types/mro';

export function MroStatusLabel({ status }: { status: MroStatus }) {
  switch (status) {
    case 'Diperiksa Logistik':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-700 whitespace-nowrap">
          <ClipboardCheck className="w-3.5 h-3.5 shrink-0" />
          <span>Diperiksa Logistik</span>
        </span>
      );
    case 'Menunggu Approval':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700 whitespace-nowrap">
          <Clock className="w-3.5 h-3.5 shrink-0" />
          <span>Menunggu Approval</span>
        </span>
      );
    case 'Disetujui Plant Manager':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 whitespace-nowrap">
          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
          <span>Disetujui</span>
        </span>
      );
    case 'Ditolak':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-rose-700 whitespace-nowrap">
          <XCircle className="w-3.5 h-3.5 shrink-0" />
          <span>Ditolak</span>
        </span>
      );
  }
}
