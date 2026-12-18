import React, { useState } from 'react';
import { ArrowRight, Droplets, Lock, ShieldCheck, User } from 'lucide-react';
import { DEMO_USERS, OPCO_NAME } from '../data/seedData';
import { useMro } from '../context/MroContext';
import { UserAccount } from '../types/mro';

export function LoginView() {
  const { login } = useMro();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const res = login(username, password);
    if (!res.ok) {
      setError(res.message);
    }
  };

  const handleQuickFill = (account: UserAccount) => {
    setUsername(account.username);
    setPassword(account.password);
    setError('');
  };

  const handleInstantLogin = (account: UserAccount) => {
    setError('');
    login(account.username, account.password);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-between">
      <header className="bg-white border-b border-slate-200 px-4 sm:px-8 py-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-lg bg-slate-900 text-white flex items-center justify-center shrink-0">
              <Droplets className="w-5 h-5" />
            </div>
            <span className="text-base sm:text-lg font-bold tracking-tight text-slate-900 truncate">
              Sistem MRO &amp; Pengeluaran Material
            </span>
          </div>
          <span className="text-xs sm:text-sm font-medium text-slate-500 whitespace-nowrap shrink-0">
            {OPCO_NAME}
          </span>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center px-4 py-8 sm:py-12">
        <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          <section className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <p className="text-xs font-semibold text-sky-700 tracking-wide mb-2">
                Akses Operasional Internal
              </p>
              <h1 className="text-2xl font-bold text-slate-900 tracking-tight text-balance">
                Masuk ke Sistem MRO Gudang
              </h1>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                Standar tunggal Form MRO MOYA (5 digit) untuk bahan kimia produksi, sparepart Kode OB, stok kimia, dan laporan Excel.
              </p>

              <div className="mt-5 p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-start gap-2.5">
                <ShieldCheck className="w-4 h-4 text-sky-700 shrink-0 mt-0.5" />
                <p className="text-xs font-medium text-slate-700 leading-relaxed">
                  Aturan kontrol gudang: <strong className="text-slate-900">Tidak ada barang keluar tanpa Nomor MRO.</strong>
                </p>
              </div>

              <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                <div>
                  <label
                    htmlFor="login-username"
                    className="block text-sm font-medium text-slate-700 mb-1.5"
                  >
                    Username
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="login-username"
                      type="text"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder="Contoh: operator / plantmanager"
                      autoComplete="username"
                      className="w-full min-h-[44px] pl-10 pr-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-xl text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-600 focus:border-sky-600"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="login-password"
                    className="block text-sm font-medium text-slate-700 mb-1.5"
                  >
                    Password
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="login-password"
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Masukkan password"
                      autoComplete="current-password"
                      className="w-full min-h-[44px] pl-10 pr-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-xl text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-600 focus:border-sky-600"
                      required
                    />
                  </div>
                </div>

                {error && (
                  <p className="text-sm font-medium text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-3.5 py-2.5">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  className="w-full min-h-[48px] px-4 py-3 bg-sky-700 hover:bg-sky-800 active:scale-[0.99] text-white text-sm font-semibold rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>Masuk Aplikasi</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>
            </div>

            <p className="mt-6 pt-4 border-t border-slate-100 text-xs text-slate-500">
              Data prototipe tersimpan secara lokal di browser (localStorage).
            </p>
          </section>

          <section className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <div className="flex flex-wrap items-baseline justify-between gap-2 mb-5">
                <div>
                  <h2 className="text-lg font-bold text-slate-900">
                    Akun Demo Per Peran
                  </h2>
                  <p className="text-sm text-slate-600 mt-0.5">
                    Pilih akun di bawah untuk mengisi kredensial atau masuk langsung.
                  </p>
                </div>
                <span className="text-xs font-mono text-slate-500">
                  Password semua akun: 1234
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {DEMO_USERS.map((account) => (
                  <div
                    key={account.username}
                    className="border border-slate-200 rounded-xl p-4 bg-slate-50/50 hover:bg-slate-50 transition-colors flex flex-col justify-between gap-3"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-medium text-slate-500">
                          {account.department}
                        </span>
                        <span className="text-xs font-mono font-medium text-slate-700">
                          {account.username} / {account.password}
                        </span>
                      </div>
                      <h3 className="mt-1.5 text-base font-bold text-slate-900">
                        {account.roleLabel}
                      </h3>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {account.name} · NPP {account.npp}
                      </p>
                      <p className="mt-2 text-xs text-slate-600 leading-relaxed">
                        {account.description}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 pt-2 border-t border-slate-200/70">
                      <button
                        type="button"
                        onClick={() => handleQuickFill(account)}
                        className="flex-1 min-h-[40px] px-3 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer whitespace-nowrap"
                      >
                        Isi Akun Demo
                      </button>
                      <button
                        type="button"
                        onClick={() => handleInstantLogin(account)}
                        className="min-h-[40px] px-3.5 py-2 text-xs font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap"
                      >
                        Masuk
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs text-slate-600">
              <div>
                <span className="font-semibold text-slate-900 block">Nomor MRO 5 Digit</span>
                <span>Urut otomatis 00001, 00002, dst. (cetak A5)</span>
              </div>
              <div>
                <span className="font-semibold text-slate-900 block">Stok Kimia Langsung</span>
                <span>Pantau stok kimia tanpa buka Open Bravo</span>
              </div>
              <div>
                <span className="font-semibold text-slate-900 block">Import &amp; Export Excel</span>
                <span>Master Kode OB + Laporan Rentang Tanggal &amp; Monthly</span>
              </div>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
