import { useState } from 'react';
import { LogOut, RotateCcw, ShieldCheck } from 'lucide-react';
import { useMro } from '../context/MroContext';
import { OPCO_NAME } from '../data/seedData';

interface SettingsViewProps {
  onNotify: (message: string) => void;
}

export function SettingsView({ onNotify }: SettingsViewProps) {
  const { currentUser, mros, sparepartMaster, resetDemoData, logout } = useMro();
  const [confirmReset, setConfirmReset] = useState(false);

  if (!currentUser) return null;

  const handleReset = () => {
    resetDemoData();
    setConfirmReset(false);
    onNotify('Data demo prototipe berhasil direset ke kondisi awal.');
  };

  return (
    <div className="max-w-3xl space-y-5">
      <section className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-4">
        <div>
          <p className="text-xs font-semibold text-sky-700">Profil &amp; Pengaturan</p>
          <h1 className="mt-1 text-xl font-bold text-slate-900">Informasi Akun &amp; Data Demo</h1>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-100 text-sm">
          <div>
            <span className="text-xs text-slate-500 block">Nama Pengguna</span>
            <span className="font-semibold text-slate-900">{currentUser.name}</span>
          </div>
          <div>
            <span className="text-xs text-slate-500 block">Peran / NPP</span>
            <span className="font-semibold text-slate-900">
              {currentUser.roleLabel} (NPP {currentUser.npp})
            </span>
          </div>
          <div>
            <span className="text-xs text-slate-500 block">Departemen</span>
            <span className="font-semibold text-slate-900">{currentUser.department}</span>
          </div>
          <div>
            <span className="text-xs text-slate-500 block">Perusahaan (Opco)</span>
            <span className="font-semibold text-slate-900">{OPCO_NAME}</span>
          </div>
        </div>

        <div className="pt-3 border-t border-slate-100">
          <button
            type="button"
            onClick={logout}
            className="min-h-[44px] px-4 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl inline-flex items-center gap-2 cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Ganti Akun / Keluar</span>
          </button>
        </div>
      </section>

      <section className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="flex items-start gap-3">
          <ShieldCheck className="w-5 h-5 text-sky-700 shrink-0 mt-0.5" />
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Standar Kontrol Form MRO MOYA
            </h2>
            <ul className="mt-2 space-y-1.5 text-xs sm:text-sm text-slate-600 list-disc pl-4">
              <li>Tidak ada barang keluar tanpa Nomor MRO resmi 5 digit (`00001`, `00002`, dst.).</li>
              <li>
                Pemohon dicatat sebagai Leader / SPV Produksi atau Leader / SPV Maintenance, dan disetujui oleh Plant Manager.
              </li>
              <li>
                Stok bahan kimia terpantau langsung di web tanpa perlu membuka Open Bravo, dan dapat direvisi jika terjadi kesalahan input.
              </li>
              <li>
                Template cetak standar MOYA (`MIH/SCMA/FM-014 Rev00`) disiapkan dalam ukuran A5 Landscape.
              </li>
            </ul>
          </div>
        </div>
      </section>

      <section className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-4">
        <div>
          <h2 className="text-base font-bold text-slate-900">Penyimpanan Prototipe (LocalStorage)</h2>
          <p className="text-xs sm:text-sm text-slate-600 mt-1">
            Saat ini tersimpan{' '}
            <strong className="font-mono tabular-nums text-slate-900">{mros.length}</strong> dokumen MRO dan{' '}
            <strong className="font-mono tabular-nums text-slate-900">{sparepartMaster.length}</strong> item Master Kode OB di browser.
          </p>
        </div>

        {!confirmReset ? (
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="min-h-[44px] px-4 py-2 text-xs font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-xl inline-flex items-center gap-2 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Reset Data Demo</span>
          </button>
        ) : (
          <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 space-y-3">
            <p className="text-xs sm:text-sm font-medium text-rose-900">
              Kembalikan seluruh transaksi MRO, stok bahan kimia, master Kode OB, dan status GS ke data demo awal?
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleReset}
                className="min-h-[40px] px-4 py-2 text-xs font-semibold text-white bg-rose-700 hover:bg-rose-800 rounded-xl cursor-pointer"
              >
                Ya, Reset Data Demo
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="min-h-[40px] px-4 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 rounded-xl cursor-pointer"
              >
                Batal
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
