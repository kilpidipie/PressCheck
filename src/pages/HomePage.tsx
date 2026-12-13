import React, { useEffect, useRef, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  BadgeCheck,
  Bell,
  BookOpen,
  Check,
  CheckSquare,
  ClipboardCheck,
  FileCheck2,
  History,
  MessageSquareText,
  Newspaper,
  Pencil,
  X,
} from 'lucide-react';
import { BrandLogo } from '../components/BrandLogo';
import { useUser } from '../context/UserContext';
import { getAuditHistory } from '../utils/storage';

const NAME_PATTERN = /^[A-Za-zÀ-ÖØ-öø-ÿ\s.']+$/;

export const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const { userName, setUserName } = useUser();
  const [editingName, setEditingName] = useState(false);
  const [draftName, setDraftName] = useState(userName);
  const [nameError, setNameError] = useState('');
  const [notifOpen, setNotifOpen] = useState(false);
  const [historyCount, setHistoryCount] = useState(0);

  const notifRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setHistoryCount(getAuditHistory().length);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
    };
    if (notifOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [notifOpen]);

  if (!userName) {
    return <Navigate to="/" replace />;
  }

  const handleSaveName = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = draftName.trim();
    if (trimmed.length < 2) {
      setNameError('Nama minimal 2 karakter.');
      return;
    }
    if (trimmed.length > 30) {
      setNameError('Nama maksimal 30 karakter.');
      return;
    }
    if (!NAME_PATTERN.test(trimmed)) {
      setNameError('Nama hanya boleh berisi huruf, spasi, titik, dan apostrof.');
      return;
    }
    const saved = setUserName(trimmed);
    setDraftName(saved);
    setNameError('');
    setEditingName(false);
  };

  return (
    <div className="flex flex-col pb-6">
      {/* Hero Header: auto height, 20px top/sides, 28px bottom, overflow-hidden */}
      <section className="relative overflow-hidden h-auto rounded-b-[28px] px-5 pt-5 pb-7 bg-[linear-gradient(135deg,#0B1F3F_0%,#14284B_52%,#1D4ED8_100%)] text-white shadow-[0_10px_26px_rgba(11,31,63,0.18)] pc-fade-in flex flex-col">
        {/* a) Thin dot pattern (8-10% opacity) */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 pc-dot-grid-hero" />

        {/* b) Two blurred ambient glow circles (cyan & blue) with drift */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-12 -right-10 z-0 w-44 h-44 rounded-full bg-[#22D3EE]/30 blur-3xl pc-drift-1"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-14 -left-12 z-0 w-44 h-44 rounded-full bg-[#3B82F6]/30 blur-3xl pc-drift-2"
        />

        {/* c) Three floating transparent line icons inside hero right side */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-4 top-16 bottom-4 z-0 w-24 flex flex-col items-end justify-between"
        >
          <div className="mr-1 pc-float-a">
            <FileCheck2 className="w-7 h-7 text-[#5EEAD4]/22" strokeWidth={1.5} />
          </div>
          <div className="mr-7 pc-float-b">
            <MessageSquareText className="w-6 h-6 text-white/16" strokeWidth={1.5} />
          </div>
          <div className="mr-1 pc-float-c">
            <Newspaper className="w-7 h-7 text-[#22D3EE]/20" strokeWidth={1.5} />
          </div>
        </div>

        {/* Top Bar inside Hero (Glassmorphism) */}
        <header className="relative z-20 flex items-center justify-between gap-2 min-w-0">
          <div className="h-10 pl-1.5 pr-2.5 rounded-xl bg-white/12 border border-white/20 backdrop-blur-[8px] flex items-center gap-2 min-w-0 shrink-0">
            <BrandLogo size="sm" />
            <span className="font-sora text-sm font-bold tracking-tight text-white whitespace-nowrap">
              PressCheck
            </span>
          </div>

          <div className="flex items-center gap-1.5 min-w-0">
            {/* Notification Bell Popover */}
            <div className="relative shrink-0" ref={notifRef}>
              <button
                type="button"
                onClick={() => setNotifOpen((prev) => !prev)}
                aria-label="Notifikasi"
                aria-expanded={notifOpen}
                className="w-10 h-10 rounded-xl bg-white/12 border border-white/20 backdrop-blur-[8px] flex items-center justify-center text-white hover:bg-white/20 pc-interactive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#22D3EE]"
              >
                <Bell className="w-4 h-4" strokeWidth={1.9} />
              </button>

              {notifOpen && (
                <div
                  role="dialog"
                  aria-label="Daftar Notifikasi"
                  className="absolute right-0 mt-2 w-52 bg-white border border-[#D9E2F2] rounded-2xl shadow-[0_12px_30px_rgba(11,31,63,0.20)] p-3 z-30 text-[#0F1B33]"
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-bold text-[#14284B]">Notifikasi</span>
                    <button
                      type="button"
                      onClick={() => setNotifOpen(false)}
                      aria-label="Tutup notifikasi"
                      className="text-[#64748B] hover:text-[#0F1B33] p-0.5"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <p className="text-xs text-[#64748B]">Belum ada notifikasi</p>
                </div>
              )}
            </div>

            {/* User Name Chip (Glassmorphism, safe truncation on 360px) */}
            <button
              type="button"
              onClick={() => {
                setDraftName(userName);
                setNameError('');
                setEditingName(true);
              }}
              className="h-10 max-w-[124px] sm:max-w-[140px] px-2.5 rounded-xl bg-white/12 border border-white/20 backdrop-blur-[8px] flex items-center gap-1.5 text-xs font-semibold text-white hover:bg-white/20 pc-interactive min-w-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#22D3EE]"
            >
              <span className="truncate">{userName}</span>
              <Pencil className="w-3 h-3 text-[#5EEAD4] shrink-0" />
            </button>
          </div>
        </header>

        {/* Hero Title + Tagline + Greeting stacked cleanly */}
        <div className="relative z-10 mt-3.5 pr-12 pc-rise-in">
          <div className="relative inline-block overflow-hidden rounded-md">
            <h1 className="font-sora text-[29px] font-extrabold tracking-[-0.025em] leading-tight">
              <span className="text-white">Press</span>
              <span className="bg-gradient-to-r from-[#22D3EE] to-[#5EEAD4] bg-clip-text text-transparent">
                Check
              </span>
            </h1>
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-0 w-14 bg-gradient-to-r from-transparent via-white/45 to-transparent pc-shimmer-once"
            />
          </div>

          <p className="mt-1 text-xs font-medium text-white/80">
            Cek dulu sebelum publik melihat.
          </p>

          <div className="mt-3">
            <p className="font-sora text-[18px] font-bold tracking-tight text-white leading-snug truncate">
              Hello, {userName}!
            </p>
            <p className="mt-0.5 text-xs text-white/80">
              Siap menyiapkan publikasi hari ini?
            </p>
          </div>
        </div>
      </section>

      {/* Main Content starting 18px BELOW Hero bottom, normal vertical flow */}
      <div className="px-4 pt-[18px] flex flex-col gap-3.5">
        {/* Three Highlight Chips Row */}
        <section aria-label="Keunggulan utama" className="pc-stagger-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-white/95 border border-[#D9E2F2] text-[11px] font-semibold text-[#14284B] shadow-[0_2px_6px_rgba(20,40,75,0.04)]">
              <CheckSquare className="w-3.5 h-3.5 text-[#0E7C86]" />
              5W+1H
            </span>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-white/95 border border-[#D9E2F2] text-[11px] font-semibold text-[#14284B] shadow-[0_2px_6px_rgba(20,40,75,0.04)]">
              <BadgeCheck className="w-3.5 h-3.5 text-[#2563EB]" />
              Cek Nama &amp; Gelar
            </span>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-white/95 border border-[#D9E2F2] text-[11px] font-semibold text-[#14284B] shadow-[0_2px_6px_rgba(20,40,75,0.04)]">
              <Newspaper className="w-3.5 h-3.5 text-[#1D4ED8]" />
              Rekomendasi Media
            </span>
          </div>
        </section>

        {/* Primary Card: Mulai Audit Naskah */}
        <section className="pc-stagger-2">
          <button
            type="button"
            onClick={() => navigate('/audit')}
            className="w-full text-left bg-[#14284B] text-white rounded-[20px] p-5 border border-white/15 shadow-[0_10px_24px_rgba(11,31,63,0.14)] hover:bg-[#19325E] pc-interactive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#22D3EE]"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="w-11 h-11 rounded-xl bg-white/12 border border-white/15 flex items-center justify-center shrink-0">
                <ClipboardCheck className="w-6 h-6 text-[#5EEAD4]" strokeWidth={2} />
              </div>
              <span className="w-10 h-10 rounded-xl bg-[#2563EB] flex items-center justify-center shrink-0 shadow-sm">
                <ArrowRight className="w-5 h-5 text-white" />
              </span>
            </div>
            <h2 className="font-sora mt-3.5 text-lg font-bold tracking-tight text-white">
              Mulai Audit Naskah
            </h2>
            <p className="mt-1 text-sm text-slate-200 leading-relaxed">
              Periksa kelengkapan dan ketepatan konten sebelum dipublikasikan.
            </p>
          </button>
        </section>

        {/* Secondary Card: Cari Media Publikasi */}
        <section className="pc-stagger-3">
          <button
            type="button"
            onClick={() => navigate('/media')}
            className="w-full text-left bg-[#E8F0FE] border border-[#D9E2F2] rounded-[20px] p-5 shadow-[0_6px_18px_rgba(20,40,75,0.06)] hover:bg-[#DCE8FD] pc-interactive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
          >
            <div className="flex items-center justify-between gap-3">
              <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center shrink-0 shadow-xs">
                <Newspaper className="w-5 h-5 text-[#2563EB]" strokeWidth={2} />
              </div>
              <ArrowRight className="w-5 h-5 text-[#2563EB] shrink-0" />
            </div>
            <h2 className="font-sora mt-3.5 text-base font-bold text-[#14284B]">
              Cari Media Publikasi
            </h2>
            <p className="mt-1 text-sm text-[#475569] leading-relaxed">
              Temukan media online yang sesuai dengan anggaran dan kebutuhan publikasi.
            </p>
          </button>
        </section>

        {/* Fitur Pendukung */}
        <section className="space-y-3 pt-1 pc-stagger-4">
          <h2 className="text-sm font-bold text-[#14284B]">Fitur Pendukung</h2>
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => navigate('/riwayat')}
              className="text-left bg-white border border-[#D9E2F2] rounded-[18px] p-4 shadow-[0_4px_14px_rgba(20,40,75,0.05)] hover:border-[#2563EB]/40 pc-interactive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
            >
              <div className="w-10 h-10 rounded-xl bg-[#F5F7FB] flex items-center justify-center text-[#2563EB]">
                <History className="w-5 h-5" strokeWidth={2} />
              </div>
              <h3 className="font-sora mt-3 text-sm font-bold text-[#14284B]">
                Riwayat Pemeriksaan
              </h3>
              <p className="mt-1 text-xs text-[#64748B] leading-relaxed">
                Lihat hasil audit yang tersimpan
                {historyCount > 0 ? ` (${historyCount})` : ''}
              </p>
            </button>

            <button
              type="button"
              onClick={() => navigate('/panduan')}
              className="text-left bg-white border border-[#D9E2F2] rounded-[18px] p-4 shadow-[0_4px_14px_rgba(20,40,75,0.05)] hover:border-[#2563EB]/40 pc-interactive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
            >
              <div className="w-10 h-10 rounded-xl bg-[#F5F7FB] flex items-center justify-center text-[#0E7C86]">
                <BookOpen className="w-5 h-5" strokeWidth={2} />
              </div>
              <h3 className="font-sora mt-3 text-sm font-bold text-[#14284B]">
                Panduan Penggunaan
              </h3>
              <p className="mt-1 text-xs text-[#64748B] leading-relaxed">
                Cara memakai PressCheck dengan maksimal
              </p>
            </button>
          </div>
        </section>
      </div>

      {/* Edit Name Modal */}
      {editingName && (
        <div className="fixed inset-0 z-50 bg-[#0F1B33]/40 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-4">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="modal-name-title"
            className="w-full max-w-[398px] bg-white rounded-[20px] border border-[#D9E2F2] p-5 shadow-xl"
          >
            <div className="flex items-center justify-between mb-3">
              <h2 id="modal-name-title" className="text-base font-bold text-[#14284B]">
                Ubah Nama Pengguna
              </h2>
              <button
                type="button"
                onClick={() => setEditingName(false)}
                aria-label="Tutup"
                className="w-9 h-9 rounded-xl flex items-center justify-center text-[#64748B] hover:bg-[#F5F7FB]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSaveName} className="space-y-4">
              <div>
                <label
                  htmlFor="user-name-input"
                  className="block text-xs font-semibold text-[#64748B] mb-1.5"
                >
                  Nama panggilan di beranda
                </label>
                <input
                  id="user-name-input"
                  type="text"
                  maxLength={35}
                  value={draftName}
                  onChange={(e) => {
                    setDraftName(e.target.value);
                    if (nameError) setNameError('');
                  }}
                  placeholder="Masukkan nama Anda"
                  autoFocus
                  className="w-full h-11 px-3.5 rounded-xl border border-[#D9E2F2] text-sm text-[#0F1B33] focus:outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/20"
                />
                {nameError && (
                  <p className="mt-1.5 text-xs font-medium text-[#DC2626]">{nameError}</p>
                )}
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setEditingName(false)}
                  className="flex-1 h-11 rounded-xl border border-[#D9E2F2] text-sm font-semibold text-[#64748B] hover:bg-[#F5F7FB]"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="flex-1 h-11 rounded-xl bg-[#2563EB] text-white text-sm font-semibold flex items-center justify-center gap-1.5 hover:bg-[#1D4ED8]"
                >
                  <Check className="w-4 h-4" />
                  Simpan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
