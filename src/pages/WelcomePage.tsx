import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  BadgeCheck,
  CheckSquare,
  FileCheck2,
  MessageSquareText,
  Newspaper,
  User,
} from 'lucide-react';
import { BrandLogo } from '../components/BrandLogo';
import { useUser } from '../context/UserContext';

const NAME_PATTERN = /^[A-Za-zÀ-ÖØ-öø-ÿ\s.']+$/;

function validateName(raw: string): { valid: boolean; error: string } {
  const trimmed = raw.trim();
  if (trimmed.length < 2) {
    return { valid: false, error: 'Nama minimal 2 karakter.' };
  }
  if (trimmed.length > 30) {
    return { valid: false, error: 'Nama maksimal 30 karakter.' };
  }
  if (!NAME_PATTERN.test(trimmed)) {
    return {
      valid: false,
      error: 'Nama hanya boleh berisi huruf, spasi, titik, dan apostrof.',
    };
  }
  return { valid: true, error: '' };
}

export const WelcomePage: React.FC = () => {
  const navigate = useNavigate();
  const { userName, setUserName } = useUser();

  const [stage, setStage] = useState<1 | 2>(1);
  const [fadingOutStage1, setFadingOutStage1] = useState(false);
  const [leavingToHome, setLeavingToHome] = useState(false);

  const [nameInput, setNameInput] = useState<string>(userName || '');
  const [touched, setTouched] = useState<boolean>(false);

  const inputRef = useRef<HTMLInputElement>(null);

  const validation = useMemo(() => validateName(nameInput), [nameInput]);

  useEffect(() => {
    if (stage === 2) {
      const timer = window.setTimeout(() => {
        inputRef.current?.focus();
      }, 120);
      return () => window.clearTimeout(timer);
    }
  }, [stage]);

  const handleGoStage2 = () => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      setStage(2);
      return;
    }

    setFadingOutStage1(true);
    window.setTimeout(() => {
      setFadingOutStage1(false);
      setStage(2);
    }, 180);
  };

  const handleBackStage1 = () => {
    setStage(1);
    setTouched(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setTouched(true);
    if (!validation.valid) return;

    setUserName(nameInput.trim());

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      navigate('/beranda', { replace: true });
      return;
    }

    setLeavingToHome(true);
    window.setTimeout(() => {
      navigate('/beranda', { replace: true });
    }, 180);
  };

  return (
    <div
      className={`min-h-dvh w-full relative overflow-hidden flex flex-col bg-[linear-gradient(135deg,#0B1F3F_0%,#14284B_52%,#1D4ED8_100%)] text-white transition-opacity duration-200 ${
        leavingToHome ? 'opacity-0' : 'opacity-100'
      }`}
    >
      {/* Decorative background layers (inside overflow-hidden, pointer-events-none, z-0) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 pc-dot-grid-hero"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-16 -right-14 z-0 w-56 h-56 rounded-full bg-[#22D3EE]/30 blur-3xl pc-drift-1"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-16 -left-14 z-0 w-60 h-60 rounded-full bg-[#3B82F6]/30 blur-3xl pc-drift-2"
      />

      {/* Gently floating line icons */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-14 z-0 px-5 flex items-start justify-between"
      >
        <div className="mt-10 pc-float-b">
          <MessageSquareText className="w-7 h-7 text-white/15" strokeWidth={1.5} />
        </div>
        <div className="flex flex-col items-end gap-12">
          <div className="pc-float-a">
            <FileCheck2 className="w-8 h-8 text-[#5EEAD4]/22" strokeWidth={1.5} />
          </div>
          <div className="mr-3 pc-float-c">
            <Newspaper className="w-7 h-7 text-[#22D3EE]/18" strokeWidth={1.5} />
          </div>
        </div>
      </div>

      {/* Main layout container (scrollable if virtual keyboard shrinks mobile height) */}
      <div className="relative z-10 flex-1 flex flex-col justify-between px-5 pt-8 pb-7 overflow-y-auto">
        {/* Top / Center Brand Area: scales cleanly between Stage 1 and Stage 2 */}
        <div
          className={`flex flex-col items-center text-center transition-all duration-300 ease-out ${
            stage === 1 ? 'my-auto py-4' : 'pt-2 pb-4'
          }`}
        >
          <div
            className={`transition-transform duration-300 ease-out rounded-2xl ring-1 ring-white/20 shadow-[0_12px_32px_rgba(0,0,0,0.28)] ${
              stage === 1 ? 'mb-4 pc-splash-logo scale-100' : 'mb-2.5 scale-[0.78]'
            }`}
          >
            <BrandLogo size="lg" />
          </div>

          <div className="relative inline-block overflow-hidden rounded-md">
            <h1
              className={`font-sora font-extrabold tracking-[-0.025em] leading-tight transition-all duration-300 ${
                stage === 1 ? 'text-[32px]' : 'text-[24px]'
              }`}
            >
              <span className="text-white">Press</span>
              <span className="bg-gradient-to-r from-[#22D3EE] to-[#5EEAD4] bg-clip-text text-transparent">
                Check
              </span>
            </h1>
            {stage === 1 && (
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 left-0 w-14 bg-gradient-to-r from-transparent via-white/45 to-transparent pc-shimmer-once"
              />
            )}
          </div>

          <p
            className={`font-medium text-white/85 transition-all duration-300 ${
              stage === 1 ? 'mt-1.5 text-sm' : 'mt-0.5 text-xs'
            }`}
          >
            Cek dulu sebelum publik melihat.
          </p>

          {/* Stage 1 only: Description + 3 Badges */}
          {stage === 1 && (
            <div
              className={`mt-5 space-y-5 transition-opacity duration-200 ${
                fadingOutStage1 ? 'opacity-0' : 'opacity-100'
              }`}
            >
              <p className="text-[13px] text-white/80 leading-relaxed max-w-[330px] mx-auto pc-rise-in">
                Periksa kelengkapan dan diksi naskah humasmu sebelum dipublikasikan.
                Lalu temukan media yang sesuai dengan anggaranmu.
              </p>

              <div className="flex flex-wrap items-center justify-center gap-2 pc-stagger-1">
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/12 border border-white/20 backdrop-blur-[8px] text-[11px] font-semibold text-white">
                  <CheckSquare className="w-3.5 h-3.5 text-[#5EEAD4]" />
                  Cek 5W+1H
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/12 border border-white/20 backdrop-blur-[8px] text-[11px] font-semibold text-white">
                  <BadgeCheck className="w-3.5 h-3.5 text-[#22D3EE]" />
                  Cek Nama dan Gelar
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/12 border border-white/20 backdrop-blur-[8px] text-[11px] font-semibold text-white">
                  <Newspaper className="w-3.5 h-3.5 text-[#5EEAD4]" />
                  Rekomendasi Media
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Bottom Area */}
        {stage === 1 ? (
          <div
            className={`pt-4 transition-opacity duration-200 pc-stagger-2 ${
              fadingOutStage1 ? 'opacity-0' : 'opacity-100'
            }`}
          >
            <button
              type="button"
              onClick={handleGoStage2}
              className="w-full h-[52px] rounded-2xl bg-[#2563EB] text-white text-sm font-bold flex items-center justify-center gap-2 ring-1 ring-white/20 shadow-[0_12px_28px_rgba(11,31,63,0.35)] hover:bg-[#1D4ED8] pc-interactive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#22D3EE]"
            >
              Get Started
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <div className="mt-auto pt-2 pc-slide-up">
            <div className="bg-white rounded-[24px] p-5 text-[#0F1B33] border border-[#D9E2F2] shadow-[0_18px_42px_rgba(11,31,63,0.35)]">
              <h2 className="font-sora text-lg font-bold text-[#14284B]">
                Masukan Nama Pengguna?
              </h2>
              <p className="mt-1 text-xs text-[#64748B] leading-relaxed">
                Nama ini akan dipakai untuk menyapamu di Beranda.
              </p>

              <form onSubmit={handleSubmit} className="mt-4 space-y-3" noValidate>
                <div>
                  <label htmlFor="welcome-name-input" className="sr-only">
                    Nama pengguna
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      ref={inputRef}
                      id="welcome-name-input"
                      type="text"
                      maxLength={35}
                      value={nameInput}
                      onChange={(e) => {
                        setNameInput(e.target.value);
                        if (!touched) setTouched(true);
                      }}
                      placeholder="Ketik namamu di sini"
                      autoComplete="name"
                      className={`w-full h-12 pl-10 pr-3.5 rounded-xl bg-[#F5F7FB] border text-sm text-[#0F1B33] placeholder:text-[#94A3B8] focus:bg-white focus:outline-none focus:ring-2 ${
                        touched && !validation.valid
                          ? 'border-[#DC2626] focus:border-[#DC2626] focus:ring-[#DC2626]/15'
                          : 'border-[#D9E2F2] focus:border-[#2563EB] focus:ring-[#2563EB]/20'
                      }`}
                    />
                  </div>
                  {touched && !validation.valid && (
                    <p
                      role="alert"
                      className="mt-1.5 text-xs font-medium text-[#DC2626]"
                    >
                      {validation.error}
                    </p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={!validation.valid}
                  className={`w-full h-12 rounded-2xl text-sm font-bold flex items-center justify-center gap-2 transition-colors ${
                    validation.valid
                      ? 'bg-[#2563EB] text-white hover:bg-[#1D4ED8] shadow-[0_8px_20px_rgba(37,99,235,0.25)] pc-interactive'
                      : 'bg-[#E2E8F0] text-[#94A3B8] cursor-not-allowed'
                  }`}
                >
                  Start
                  <ArrowRight className="w-4 h-4" />
                </button>

                <div className="text-center pt-0.5">
                  <button
                    type="button"
                    onClick={handleBackStage1}
                    className="h-9 px-4 text-xs font-semibold text-[#64748B] hover:text-[#14284B] transition-colors"
                  >
                    Kembali
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
