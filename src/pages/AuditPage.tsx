import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  BookmarkCheck,
  Check,
  CheckCircle2,
  FileText,
  Newspaper,
  Pencil,
  RotateCcw,
  Settings2,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { ManageDictModal } from '../components/ManageDictModal';
import { ManageRefsModal } from '../components/ManageRefsModal';
import { PageHeader } from '../components/PageHeader';
import { SAMPLE_DRAFT_CONTENT, SAMPLE_DRAFT_TITLE } from '../data/seedData';
import {
  DictEntry,
  FiveWKey,
  FiveWOneHState,
  ForbiddenWord,
  OfficialReference,
  PlatformConfig,
} from '../types/presscheck';
import {
  applyDictionReplacement,
  calculateAuditResult,
  countWords,
  detectDiction,
  detectFiveWOneH,
  findHighSimilarityInHistory,
  verifyOfficialReferences,
} from '../utils/auditEngine';
import {
  addAuditToHistory,
  getAuditHistory,
  getForbiddenWords,
  getNonStandardDict,
  getOfficialRefs,
  getPlatforms,
  saveForbiddenWords,
  saveNonStandardDict,
  saveOfficialRefs,
  savePlatforms,
} from '../utils/storage';

const STEP_LABELS = ['NASKAH', '5W+1H', 'VERIFIKASI', 'DIKSI', 'KARAKTER', 'HASIL'];

export const AuditPage: React.FC = () => {
  const navigate = useNavigate();

  const [step, setStep] = useState<number>(0);
  const [judul, setJudul] = useState<string>('');
  const [naskah, setNaskah] = useState<string>('');

  // Persisted rule datasets
  const [refs, setRefs] = useState<OfficialReference[]>(() => getOfficialRefs());
  const [nonStandardDict, setNonStandardDict] = useState<DictEntry[]>(() =>
    getNonStandardDict()
  );
  const [forbiddenWords, setForbiddenWords] = useState<ForbiddenWord[]>(() =>
    getForbiddenWords()
  );
  const [platforms, setPlatforms] = useState<PlatformConfig[]>(() => getPlatforms());
  const [selectedPlatformId, setSelectedPlatformId] = useState<string>('media-online');

  // Step 2: 5W+1H state
  const [fiveW, setFiveW] = useState<FiveWOneHState>(() =>
    detectFiveWOneH('', '', getOfficialRefs())
  );

  // Modals
  const [refsModalOpen, setRefsModalOpen] = useState(false);
  const [dictModalOpen, setDictModalOpen] = useState(false);

  // Platform limit editor
  const [editingLimit, setEditingLimit] = useState(false);
  const [limitInput, setLimitInput] = useState('');

  // History save state
  const [savedSnapshotKey, setSavedSnapshotKey] = useState<string>('');
  const [customFixes, setCustomFixes] = useState<Record<string, string>>({});

  // Animated score state for Step 6
  const [displayScore, setDisplayScore] = useState<number>(0);
  const [animatedRingScore, setAnimatedRingScore] = useState<number>(0);

  // Sync 5W+1H automatically when draft or refs change (preserving manual overrides)
  useEffect(() => {
    setFiveW((prev) => detectFiveWOneH(judul, naskah, refs, prev));
  }, [judul, naskah, refs]);

  const selectedPlatform = useMemo(
    () => platforms.find((p) => p.id === selectedPlatformId) || platforms[0],
    [platforms, selectedPlatformId]
  );

  const refCheck = useMemo(
    () => verifyOfficialReferences(naskah, refs),
    [naskah, refs]
  );

  const dictionResult = useMemo(
    () => detectDiction(naskah, nonStandardDict, forbiddenWords),
    [naskah, nonStandardDict, forbiddenWords]
  );

  const auditResult = useMemo(
    () =>
      calculateAuditResult({
        judul,
        naskah,
        fiveW,
        refs,
        nonStandardDict,
        forbiddenWords,
        platform: selectedPlatform,
      }),
    [judul, naskah, fiveW, refs, nonStandardDict, forbiddenWords, selectedPlatform]
  );

  const historyList = useMemo(() => getAuditHistory(), [savedSnapshotKey]);
  const similarityWarning = useMemo(
    () => findHighSimilarityInHistory(judul, naskah, historyList),
    [judul, naskah, historyList]
  );

  const currentSnapshotKey = `${judul}::${naskah}::${selectedPlatform.id}::${auditResult.totalScore}`;
  const isAlreadySaved = savedSnapshotKey === currentSnapshotKey;

  useEffect(() => {
    if (step !== 5) {
      setDisplayScore(0);
      setAnimatedRingScore(0);
      return;
    }

    const target = auditResult.totalScore;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      setDisplayScore(target);
      setAnimatedRingScore(target);
      return;
    }

    setDisplayScore(0);
    setAnimatedRingScore(0);
    const ringTimer = window.requestAnimationFrame(() => {
      setAnimatedRingScore(target);
    });

    const duration = 900;
    const startTime = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / duration);
      // Smooth ease-out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayScore(Math.round(target * eased));
      if (progress < 1) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(ringTimer);
      window.cancelAnimationFrame(rafId);
    };
  }, [step, auditResult.totalScore]);

  const canProceedFromStep1 = judul.trim().length > 0 && naskah.trim().length > 0;

  const handleLoadSample = () => {
    setJudul(SAMPLE_DRAFT_TITLE);
    setNaskah(SAMPLE_DRAFT_CONTENT);
    setFiveW(detectFiveWOneH(SAMPLE_DRAFT_TITLE, SAMPLE_DRAFT_CONTENT, refs));
  };

  const handleResetAudit = () => {
    setJudul('');
    setNaskah('');
    setSelectedPlatformId('media-online');
    setFiveW(detectFiveWOneH('', '', refs));
    setSavedSnapshotKey('');
    setCustomFixes({});
    setStep(0);
  };

  const handleToggleFiveW = (key: FiveWKey) => {
    setFiveW((prev) => ({
      ...prev,
      [key]: {
        ...prev[key],
        met: !prev[key].met,
        manualOverride: true,
      },
    }));
  };

  const handleSavePlatformLimit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = Number(limitInput);
    if (!Number.isFinite(parsed) || parsed < 50 || parsed > 20000) return;
    const next = platforms.map((p) =>
      p.id === selectedPlatform.id ? { ...p, batasKarakter: Math.round(parsed) } : p
    );
    setPlatforms(next);
    savePlatforms(next);
    setEditingLimit(false);
  };

  const handleSaveToHistory = () => {
    if (isAlreadySaved) return;
    addAuditToHistory({
      id: `audit-${Date.now()}`,
      judul: judul.trim(),
      naskah,
      tanggalISO: new Date().toISOString(),
      platformNama: selectedPlatform.nama,
      batasKarakter: selectedPlatform.batasKarakter,
      charCount: auditResult.charCount,
      skor: auditResult.totalScore,
      status: auditResult.status,
      fiveWMetCount: auditResult.fiveWMetCount,
      refSummary: auditResult.refCheck.summary,
      dictionCount: auditResult.dictionOccurrences.length,
      reasons: auditResult.reasons,
      fixes: auditResult.fixes,
      breakdown: auditResult.breakdown,
    });
    setSavedSnapshotKey(currentSnapshotKey);
  };

  const handleBack = () => {
    if (step > 0) {
      setStep((s) => s - 1);
    } else {
      navigate('/beranda');
    }
  };

  const renderHighlightedDraft = () => {
    const occs = dictionResult.occurrences;
    if (occs.length === 0) {
      return <p className="text-xs text-[#0F1B33] leading-relaxed whitespace-pre-wrap">{naskah}</p>;
    }
    const parts: React.ReactNode[] = [];
    let cursor = 0;
    occs.forEach((occ, i) => {
      if (occ.start > cursor) {
        parts.push(
          <span key={`txt-${i}`}>{naskah.slice(cursor, occ.start)}</span>
        );
      }
      const isForbidden = occ.kategori === 'terlarang';
      parts.push(
        <mark
          key={occ.id}
          title={occ.saran}
          className={`px-0.5 rounded font-semibold underline decoration-2 underline-offset-2 ${
            isForbidden
              ? 'bg-[#FDE8E8] text-[#DC2626] decoration-[#DC2626]'
              : 'bg-[#FEF3C7] text-[#B45309] decoration-[#F59E0B]'
          }`}
        >
          {naskah.slice(occ.start, occ.end)}
        </mark>
      );
      cursor = occ.end;
    });
    if (cursor < naskah.length) {
      parts.push(<span key="txt-end">{naskah.slice(cursor)}</span>);
    }
    return (
      <p className="text-xs text-[#0F1B33] leading-relaxed whitespace-pre-wrap">
        {parts}
      </p>
    );
  };

  const statusStyle =
    auditResult.status === 'Layak Rilis'
      ? {
          bg: 'bg-[#E7F6EC]',
          text: 'text-[#16A34A]',
          stroke: '#16A34A',
        }
      : auditResult.status === 'Perlu Revisi'
      ? {
          bg: 'bg-[#FEF3C7]',
          text: 'text-[#B45309]',
          stroke: '#F59E0B',
        }
      : {
          bg: 'bg-[#FDE8E8]',
          text: 'text-[#DC2626]',
          stroke: '#DC2626',
        };

  const radius = 56;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (animatedRingScore / 100) * circumference;

  return (
    <div className="pb-6 space-y-4">
      {/* Compact Dark Gradient Header */}
      <PageHeader
        title="Audit Naskah"
        subtitle={`Langkah ${step + 1} dari 6 · ${STEP_LABELS[step]}`}
        onBack={handleBack}
        rightSlot={
          step > 0 ? (
            <button
              type="button"
              onClick={handleResetAudit}
              className="h-10 px-3 rounded-xl bg-white/12 border border-white/20 backdrop-blur-[8px] text-xs font-semibold text-white hover:bg-white/20 flex items-center gap-1.5 pc-interactive"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Ulang
            </button>
          ) : undefined
        }
      />

      <div className="px-4 space-y-4">
        {/* 6-segment Progress Bar with smooth fill */}
        <div className="bg-white/90 border border-[#D9E2F2] rounded-2xl p-3 shadow-[0_2px_10px_rgba(20,40,75,0.04)] space-y-2">
          <div className="h-1.5 w-full bg-[#E8F0FE] rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-[#2563EB] to-[#0E7C86] rounded-full transition-all duration-300 ease-out"
              style={{ width: `${((step + 1) / STEP_LABELS.length) * 100}%` }}
            />
          </div>
          <div className="grid grid-cols-6 gap-1">
            {STEP_LABELS.map((label, idx) => {
              const active = idx === step;
              const passed = idx < step;
              const clickable = idx === 0 || (canProceedFromStep1 && idx <= step);
              return (
                <button
                  key={label}
                  type="button"
                  disabled={!clickable}
                  onClick={() => clickable && setStep(idx)}
                  className="text-left group focus-visible:outline-none"
                >
                  <div
                    className={`h-1 rounded-full transition-colors duration-300 ${
                      active
                        ? 'bg-[#2563EB]'
                        : passed
                        ? 'bg-[#0E7C86]'
                        : 'bg-[#D9E2F2]'
                    }`}
                  />
                  <span
                    className={`block mt-1 text-[9px] tracking-tight truncate ${
                      active
                        ? 'font-bold text-[#2563EB]'
                        : passed
                        ? 'font-semibold text-[#0E7C86]'
                        : 'font-medium text-[#64748B]'
                    }`}
                  >
                    {label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

      {/* STEP 1: NASKAH */}
      {step === 0 && (
        <section key="step-0" className="space-y-4 pc-step-slide">
          <div className="bg-white border border-[#D9E2F2] rounded-[20px] p-4 space-y-4 shadow-[0_2px_12px_rgba(20,40,75,0.04)]">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-[#2563EB]" />
                <h2 className="text-sm font-bold text-[#14284B]">Input Naskah</h2>
              </div>
              <button
                type="button"
                onClick={handleLoadSample}
                className="h-9 px-3 rounded-xl bg-[#E8F0FE] text-[#2563EB] text-xs font-bold flex items-center gap-1.5 hover:bg-[#DCE8FD] transition-colors"
              >
                <Sparkles className="w-3.5 h-3.5" />
                Muat Contoh Naskah
              </button>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="draft-title"
                className="block text-xs font-semibold text-[#14284B]"
              >
                Judul Konten
              </label>
              <input
                id="draft-title"
                type="text"
                value={judul}
                onChange={(e) => setJudul(e.target.value)}
                placeholder="Contoh: Universitas Nusantara Gelar Seminar Nasional..."
                className="w-full h-11 px-3.5 rounded-xl bg-[#F5F7FB] border border-[#D9E2F2] text-sm text-[#0F1B33] placeholder:text-[#94A3B8] focus:bg-white focus:outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="draft-body"
                  className="block text-xs font-semibold text-[#14284B]"
                >
                  Naskah
                </label>
                <span className="text-xs font-semibold text-[#64748B] tabular-nums">
                  {naskah.length}/5000 karakter
                </span>
              </div>
              <textarea
                id="draft-body"
                rows={9}
                maxLength={5000}
                value={naskah}
                onChange={(e) => setNaskah(e.target.value)}
                placeholder="Tempel atau tulis siaran pers, berita, pengumuman, atau caption di sini..."
                className="w-full p-3.5 rounded-xl bg-[#F5F7FB] border border-[#D9E2F2] text-sm text-[#0F1B33] placeholder:text-[#94A3B8] leading-relaxed focus:bg-white focus:outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15 resize-y"
              />
              {!canProceedFromStep1 && (
                <p className="text-[11px] text-[#64748B]">
                  Isi judul dan naskah terlebih dahulu untuk melanjutkan pemeriksaan.
                </p>
              )}
            </div>
          </div>

          <button
            type="button"
            disabled={!canProceedFromStep1}
            onClick={() => setStep(1)}
            className={`w-full h-12 rounded-2xl text-sm font-bold flex items-center justify-center gap-2 pc-interactive ${
              canProceedFromStep1
                ? 'bg-[#2563EB] text-white hover:bg-[#1D4ED8] shadow-[0_6px_18px_rgba(37,99,235,0.25)]'
                : 'bg-[#D9E2F2] text-[#64748B] cursor-not-allowed'
            }`}
          >
            Lanjutkan
            <ArrowRight className="w-4 h-4" />
          </button>
        </section>
      )}

      {/* STEP 2: 5W+1H */}
      {step === 1 && (
        <section key="step-1" className="space-y-4 pc-step-slide">
          <div className="bg-white border border-[#D9E2F2] rounded-[20px] p-4 flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold text-[#14284B]">Kelengkapan 5W+1H</h2>
              <p className="text-xs text-[#64748B] mt-0.5">
                Ketuk kartu bila ingin mengubah status unsur secara manual.
              </p>
            </div>
            <span className="px-3 py-1.5 rounded-xl bg-[#E8F0FE] text-[#2563EB] text-xs font-bold tabular-nums shrink-0">
              {auditResult.fiveWMetCount}/6 unsur
            </span>
          </div>

          <div className="grid grid-cols-1 gap-2.5">
            {Object.values(fiveW).map((item) => (
              <button
                key={item.key}
                type="button"
                onClick={() => handleToggleFiveW(item.key)}
                className={`w-full text-left p-3.5 rounded-[18px] border transition-all ${
                  item.met
                    ? 'bg-white border-[#D9E2F2] hover:border-[#16A34A]/50'
                    : 'bg-[#FEF3C7]/45 border-[#F59E0B]/40 hover:border-[#F59E0B]'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-[#14284B]">
                        {item.label}
                      </span>
                    </div>
                    <p className="text-xs text-[#64748B] mt-0.5">{item.question}</p>
                    <p className="text-[11px] font-medium text-[#0F1B33] mt-1.5">
                      {item.evidence}
                    </p>
                  </div>
                  <span
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold shrink-0 flex items-center gap-1 ${
                      item.met
                        ? 'bg-[#E7F6EC] text-[#16A34A]'
                        : 'bg-[#FEF3C7] text-[#B45309]'
                    }`}
                  >
                    {item.met ? (
                      <>
                        <Check className="w-3 h-3" />
                        Terpenuhi
                      </>
                    ) : (
                      'Belum'
                    )}
                  </span>
                </div>
              </button>
            ))}
          </div>

          <div className="flex gap-2.5">
            <button
              type="button"
              onClick={() => setStep(0)}
              className="h-12 px-4 rounded-2xl border border-[#D9E2F2] bg-white text-sm font-semibold text-[#14284B]"
            >
              Kembali
            </button>
            <button
              type="button"
              onClick={() => setStep(2)}
              className="flex-1 h-12 rounded-2xl bg-[#2563EB] text-white text-sm font-bold flex items-center justify-center gap-2 hover:bg-[#1D4ED8] pc-interactive"
            >
              Lanjutkan
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </section>
      )}

      {/* STEP 3: VERIFIKASI */}
      {step === 2 && (
        <section key="step-2" className="space-y-4 pc-step-slide">
          <div className="bg-white border border-[#D9E2F2] rounded-[20px] p-4 flex items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-bold text-[#14284B]">
                Verifikasi Nama, Gelar &amp; Jabatan
              </h2>
              <p className="text-xs text-[#64748B] mt-0.5">
                Dicocokkan dengan {refs.length} data acuan resmi.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setRefsModalOpen(true)}
              className="h-9 px-3 rounded-xl bg-[#E8F0FE] text-[#2563EB] text-xs font-bold flex items-center gap-1.5 shrink-0 hover:bg-[#DCE8FD]"
            >
              <Settings2 className="w-3.5 h-3.5" />
              Kelola acuan
            </button>
          </div>

          {/* Result card */}
          {!refCheck.hasAnyDetected ? (
            <div className="bg-white border border-[#D9E2F2] rounded-[20px] p-4 space-y-2">
              <div className="flex items-center gap-2 text-[#0E7C86]">
                <CheckCircle2 className="w-5 h-5" />
                <span className="text-sm font-bold">Tidak Ada Nama Acuan Terdeteksi</span>
              </div>
              <p className="text-xs text-[#64748B] leading-relaxed">
                Naskah tidak menyebut nama dari daftar acuan resmi. Nilai penuh (25/25) diberikan dengan catatan. Bila ada narasumber baru, tambahkan lewat tombol &ldquo;Kelola acuan&rdquo;.
              </p>
            </div>
          ) : refCheck.issues.length === 0 ? (
            <div className="bg-[#E7F6EC] border border-[#16A34A]/25 rounded-[20px] p-4 space-y-2.5">
              <div className="flex items-center gap-2 text-[#16A34A]">
                <CheckCircle2 className="w-5 h-5" />
                <span className="text-sm font-bold">Sesuai acuan</span>
              </div>
              <p className="text-xs text-[#0F1B33] leading-relaxed">
                Seluruh nama, gelar akademik, dan jabatan yang terdeteksi cocok dengan daftar acuan resmi.
              </p>
              <div className="space-y-1.5 pt-1">
                {refCheck.detectedRefs.map((r) => (
                  <div
                    key={r.id}
                    className="bg-white/90 rounded-xl px-3 py-2 text-xs flex items-center justify-between gap-2"
                  >
                    <div>
                      <p className="font-bold text-[#14284B]">{r.namaLengkapGelar}</p>
                      <p className="text-[11px] text-[#64748B]">{r.jabatan}</p>
                    </div>
                    <Check className="w-4 h-4 text-[#16A34A] shrink-0" />
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-2.5">
              <div className="bg-[#FDE8E8] border border-[#DC2626]/25 rounded-[20px] p-4 space-y-1">
                <div className="flex items-center gap-2 text-[#DC2626]">
                  <XCircle className="w-5 h-5" />
                  <span className="text-sm font-bold">
                    {refCheck.issues.length} Ketidaksesuaian Ditemukan
                  </span>
                </div>
                <p className="text-xs text-[#0F1B33]">
                  Perbaiki penulisan nama atau jabatan agar sesuai dengan acuan resmi sebelum dirilis.
                </p>
              </div>

              {refCheck.issues.map((iss) => (
                <div
                  key={iss.id}
                  className="bg-white border border-[#D9E2F2] rounded-2xl p-3.5 space-y-2"
                >
                  <p className="text-xs font-bold text-[#DC2626]">
                    {iss.tipe === 'gelar' ? 'Penulisan Nama & Gelar' : 'Jabatan Tidak Cocok'}
                  </p>
                  <p className="text-xs text-[#0F1B33]">{iss.pesan}</p>
                  <div className="bg-[#F5F7FB] rounded-xl p-2.5 text-xs space-y-1">
                    <p className="text-[#64748B]">
                      Tertulis: <span className="font-semibold text-[#DC2626]">{iss.ditemukan}</span>
                    </p>
                    <p className="text-[#64748B]">
                      Acuan resmi: <span className="font-bold text-[#16A34A]">{iss.seharusnya}</span>
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const next = applyDictionReplacement(
                        naskah,
                        iss.ditemukan,
                        iss.seharusnya
                      );
                      setNaskah(next);
                    }}
                    className="h-9 px-3 rounded-xl bg-[#2563EB] text-white text-xs font-bold hover:bg-[#1D4ED8]"
                  >
                    Terapkan Penulisan Resmi
                  </button>
                </div>
              ))}
            </div>
          )}

          <div className="flex gap-2.5">
            <button
              type="button"
              onClick={() => setStep(1)}
              className="h-12 px-4 rounded-2xl border border-[#D9E2F2] bg-white text-sm font-semibold text-[#14284B]"
            >
              Kembali
            </button>
            <button
              type="button"
              onClick={() => setStep(3)}
              className="flex-1 h-12 rounded-2xl bg-[#2563EB] text-white text-sm font-bold flex items-center justify-center gap-2 hover:bg-[#1D4ED8] pc-interactive"
            >
              Lanjutkan
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </section>
      )}

      {/* STEP 4: DIKSI */}
      {step === 3 && (
        <section key="step-3" className="space-y-4 pc-step-slide">
          <div className="bg-white border border-[#D9E2F2] rounded-[20px] p-4 flex items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-bold text-[#14284B]">Pemeriksaan Diksi</h2>
              <p className="text-xs text-[#64748B] mt-0.5 tabular-nums">
                {dictionResult.occurrences.length} temuan dalam naskah
              </p>
            </div>
            <button
              type="button"
              onClick={() => setDictModalOpen(true)}
              className="h-9 px-3 rounded-xl bg-[#E8F0FE] text-[#2563EB] text-xs font-bold flex items-center gap-1.5 shrink-0 hover:bg-[#DCE8FD]"
            >
              <Settings2 className="w-3.5 h-3.5" />
              Kelola kamus
            </button>
          </div>

          {/* Highlighted Text Preview */}
          <div className="bg-white border border-[#D9E2F2] rounded-[20px] p-4 space-y-2">
            <div className="flex items-center justify-between text-[11px] text-[#64748B]">
              <span className="font-bold text-[#14284B]">Pratinjau Penandaan Naskah</span>
              <span>Kuning: tidak baku · Merah: tidak disarankan</span>
            </div>
            <div className="p-3 rounded-xl bg-[#F5F7FB] border border-[#D9E2F2] max-h-52 overflow-y-auto">
              {renderHighlightedDraft()}
            </div>
          </div>

          {/* Findings List */}
          {dictionResult.grouped.length === 0 ? (
            <div className="bg-[#E7F6EC] border border-[#16A34A]/25 rounded-[20px] p-4 flex items-center gap-2.5 text-[#16A34A]">
              <CheckCircle2 className="w-5 h-5 shrink-0" />
              <p className="text-xs font-bold">
                Diksi bersih. Tidak ada kata tidak baku atau kata terlarang yang terdeteksi.
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {dictionResult.grouped.map((g) => {
                const isForbidden = g.kategori === 'terlarang';
                const hasCustom = customFixes[g.kata] !== undefined;
                const replacementTarget = hasCustom
                  ? customFixes[g.kata]
                  : g.replacementWord || g.saran;

                return (
                  <div
                    key={`${g.kategori}-${g.kata}`}
                    className="bg-white border border-[#D9E2F2] rounded-2xl p-3.5 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span
                          className={`text-sm font-bold ${
                            isForbidden ? 'text-[#DC2626]' : 'text-[#B45309]'
                          }`}
                        >
                          &ldquo;{g.kata}&rdquo;
                        </span>
                        <span className="text-xs text-[#64748B] tabular-nums">
                          {g.count}x
                        </span>
                      </div>
                      <span
                        className={`text-[11px] font-bold px-2 py-0.5 rounded-md ${
                          isForbidden
                            ? 'bg-[#FDE8E8] text-[#DC2626]'
                            : 'bg-[#FEF3C7] text-[#B45309]'
                        }`}
                      >
                        {isForbidden ? 'Tidak Disarankan' : 'Tidak Baku'}
                      </span>
                    </div>

                    <p className="text-xs text-[#0F1B33]">
                      Saran: <span className="font-semibold">{g.saran}</span>
                    </p>
                    {g.alasan && (
                      <p className="text-[11px] text-[#64748B]">{g.alasan}</p>
                    )}

                    {isForbidden ? (
                      <div className="flex items-center gap-2 pt-1">
                        <input
                          type="text"
                          value={customFixes[g.kata] ?? g.replacementWord ?? ''}
                          onChange={(e) =>
                            setCustomFixes((prev) => ({
                              ...prev,
                              [g.kata]: e.target.value,
                            }))
                          }
                          placeholder="Tulis pengganti faktual..."
                          className="flex-1 h-9 px-3 rounded-xl bg-[#F5F7FB] border border-[#D9E2F2] text-xs text-[#0F1B33] focus:outline-none focus:border-[#2563EB]"
                        />
                        <button
                          type="button"
                          disabled={!replacementTarget.trim()}
                          onClick={() =>
                            setNaskah((prev) =>
                              applyDictionReplacement(prev, g.kata, replacementTarget.trim())
                            )
                          }
                          className="h-9 px-3 rounded-xl bg-[#2563EB] text-white text-xs font-bold hover:bg-[#1D4ED8] disabled:bg-[#D9E2F2] disabled:text-[#64748B] shrink-0"
                        >
                          Terapkan saran
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() =>
                          setNaskah((prev) =>
                            applyDictionReplacement(prev, g.kata, g.saran)
                          )
                        }
                        className="h-9 px-3.5 rounded-xl bg-[#2563EB] text-white text-xs font-bold hover:bg-[#1D4ED8]"
                      >
                        Terapkan saran (&ldquo;{g.saran}&rdquo;)
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          <div className="flex gap-2.5">
            <button
              type="button"
              onClick={() => setStep(2)}
              className="h-12 px-4 rounded-2xl border border-[#D9E2F2] bg-white text-sm font-semibold text-[#14284B]"
            >
              Kembali
            </button>
            <button
              type="button"
              onClick={() => setStep(4)}
              className="flex-1 h-12 rounded-2xl bg-[#2563EB] text-white text-sm font-bold flex items-center justify-center gap-2 hover:bg-[#1D4ED8] pc-interactive"
            >
              Lanjutkan
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </section>
      )}

      {/* STEP 5: KARAKTER */}
      {step === 4 && (
        <section key="step-4" className="space-y-4 pc-step-slide">
          <div className="bg-white border border-[#D9E2F2] rounded-[20px] p-4 space-y-3">
            <h2 className="text-sm font-bold text-[#14284B]">Pilih Platform Publikasi</h2>
            <p className="text-xs text-[#64748B]">
              Panjang naskah akan dibandingkan dengan batas karakter platform tujuan.
            </p>

            <div className="grid grid-cols-2 gap-2">
              {platforms.map((plat) => {
                const selected = plat.id === selectedPlatform.id;
                return (
                  <button
                    key={plat.id}
                    type="button"
                    onClick={() => {
                      setSelectedPlatformId(plat.id);
                      setEditingLimit(false);
                    }}
                    className={`p-3 rounded-xl border text-left transition-all ${
                      selected
                        ? 'bg-[#E8F0FE] border-[#2563EB] text-[#14284B]'
                        : 'bg-[#F5F7FB] border-[#D9E2F2] text-[#0F1B33] hover:bg-white'
                    }`}
                  >
                    <p className="text-xs font-bold">{plat.nama}</p>
                    <p className="text-[11px] text-[#64748B] tabular-nums mt-0.5">
                      Maks. {plat.batasKarakter.toLocaleString('id-ID')} karakter
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Metrics & Editable Limit */}
          <div className="bg-white border border-[#D9E2F2] rounded-[20px] p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-[#14284B]">
                Statistik Naskah · {selectedPlatform.nama}
              </span>
              <button
                type="button"
                onClick={() => {
                  setLimitInput(String(selectedPlatform.batasKarakter));
                  setEditingLimit((v) => !v);
                }}
                className="text-xs font-bold text-[#2563EB] flex items-center gap-1 hover:underline"
              >
                <Pencil className="w-3.5 h-3.5" />
                Ubah batas
              </button>
            </div>

            {editingLimit && (
              <form
                onSubmit={handleSavePlatformLimit}
                className="flex items-center gap-2 bg-[#F5F7FB] p-2.5 rounded-xl border border-[#D9E2F2]"
              >
                <input
                  type="number"
                  min={50}
                  max={20000}
                  value={limitInput}
                  onChange={(e) => setLimitInput(e.target.value)}
                  className="flex-1 h-9 px-3 rounded-lg bg-white border border-[#D9E2F2] text-xs font-semibold text-[#0F1B33] tabular-nums"
                />
                <button
                  type="submit"
                  className="h-9 px-3 rounded-lg bg-[#2563EB] text-white text-xs font-bold"
                >
                  Simpan
                </button>
              </form>
            )}

            <div className="grid grid-cols-2 gap-2.5">
              <div className="bg-[#F5F7FB] rounded-xl p-3">
                <p className="text-[11px] text-[#64748B]">Jumlah Karakter</p>
                <p className="text-lg font-bold text-[#14284B] tabular-nums mt-0.5">
                  {naskah.length.toLocaleString('id-ID')}
                  <span className="text-xs font-medium text-[#64748B]">
                    {' '}
                    / {selectedPlatform.batasKarakter.toLocaleString('id-ID')}
                  </span>
                </p>
              </div>
              <div className="bg-[#F5F7FB] rounded-xl p-3">
                <p className="text-[11px] text-[#64748B]">Jumlah Kata</p>
                <p className="text-lg font-bold text-[#14284B] tabular-nums mt-0.5">
                  {countWords(naskah).toLocaleString('id-ID')} kata
                </p>
              </div>
            </div>

            {/* Progress bar */}
            {(() => {
              const ratio = naskah.length / selectedPlatform.batasKarakter;
              const barPct = Math.min(100, Math.round(ratio * 100));
              const isOver10 = naskah.length > Math.floor(selectedPlatform.batasKarakter * 1.1);
              const isOver = naskah.length > selectedPlatform.batasKarakter;
              return (
                <div className="space-y-1.5">
                  <div className="h-2.5 w-full bg-[#E8F0FE] rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all ${
                        isOver10
                          ? 'bg-[#DC2626]'
                          : isOver
                          ? 'bg-[#F59E0B]'
                          : 'bg-[#2563EB]'
                      }`}
                      style={{ width: `${barPct}%` }}
                    />
                  </div>
                  <p className="text-xs text-[#64748B]">
                    {!isOver
                      ? 'Sesuai batas platform (20/20 poin).'
                      : !isOver10
                      ? 'Melebihi batas hingga 10% (10/20 poin). Disarankan meringkas sedikit.'
                      : 'Melebihi batas lebih dari 10% (0/20 poin). Ringkas naskah sebelum rilis.'}
                  </p>
                </div>
              );
            })()}
          </div>

          <div className="flex gap-2.5">
            <button
              type="button"
              onClick={() => setStep(3)}
              className="h-12 px-4 rounded-2xl border border-[#D9E2F2] bg-white text-sm font-semibold text-[#14284B]"
            >
              Kembali
            </button>
            <button
              type="button"
              onClick={() => setStep(5)}
              className="flex-1 h-12 rounded-2xl bg-[#2563EB] text-white text-sm font-bold flex items-center justify-center gap-2 hover:bg-[#1D4ED8] pc-interactive"
            >
              Lihat Hasil Audit
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </section>
      )}

      {/* STEP 6: HASIL */}
      {step === 5 && (
        <section key="step-5" className="space-y-4 pc-step-slide">
          {/* Score Circle Card */}
          <div className="bg-white border border-[#D9E2F2] rounded-[20px] p-5 flex flex-col items-center text-center shadow-[0_4px_18px_rgba(20,40,75,0.06)]">
            <div className="relative w-36 h-36 flex items-center justify-center">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 132 132">
                <circle
                  cx="66"
                  cy="66"
                  r={radius}
                  fill="none"
                  stroke="#E8F0FE"
                  strokeWidth="10"
                />
                <circle
                  cx="66"
                  cy="66"
                  r={radius}
                  fill="none"
                  stroke={statusStyle.stroke}
                  strokeWidth="10"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={dashOffset}
                  className="transition-[stroke-dashoffset] duration-[900ms] ease-out"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="font-sora text-4xl font-extrabold text-[#14284B] tabular-nums leading-none">
                  {displayScore}
                </span>
                <span className="text-[10px] font-bold tracking-wider text-[#64748B] mt-1">
                  SKOR KESIAPAN
                </span>
              </div>
            </div>

            <div className="mt-3">
              <span
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold ${statusStyle.bg} ${statusStyle.text}`}
              >
                {auditResult.status === 'Layak Rilis' ? (
                  <CheckCircle2 className="w-3.5 h-3.5" />
                ) : auditResult.status === 'Perlu Revisi' ? (
                  <AlertTriangle className="w-3.5 h-3.5" />
                ) : (
                  <XCircle className="w-3.5 h-3.5" />
                )}
                {auditResult.status}
              </span>
            </div>

            <p className="mt-2.5 text-xs font-medium text-[#64748B] tabular-nums">
              {auditResult.platform.nama} · {auditResult.charCount} karakter dari batas{' '}
              {auditResult.platform.batasKarakter}
            </p>
          </div>

          {/* Local Similarity Warning */}
          {similarityWarning && (
            <div className="bg-[#FEF3C7] border border-[#F59E0B]/40 rounded-[18px] p-3.5 flex items-start gap-2.5">
              <AlertTriangle className="w-5 h-5 text-[#B45309] shrink-0 mt-0.5" />
              <div className="text-xs text-[#0F1B33] leading-relaxed">
                <p className="font-bold text-[#B45309]">
                  Peringatan Kemiripan Naskah ({similarityWarning.percentage}%)
                </p>
                <p className="mt-0.5">
                  Kandungan kata naskah ini mirip dengan riwayat tersimpan berjudul{' '}
                  <strong>&ldquo;{similarityWarning.matchedTitle}&rdquo;</strong>. Pemeriksaan ini membandingkan naskah di riwayat lokal perangkat Anda, bukan deteksi plagiarisme dari internet.
                </p>
              </div>
            </div>
          )}

          {/* Alasan Penilaian */}
          <div className="bg-white border border-[#D9E2F2] rounded-[20px] p-4 space-y-2.5">
            <h2 className="text-sm font-bold text-[#14284B]">Alasan Penilaian</h2>
            <ul className="space-y-2 text-xs text-[#0F1B33] leading-relaxed">
              {auditResult.reasons.map((reason, i) => (
                <li
                  key={i}
                  className="flex items-start gap-2 pc-reason-stagger"
                  style={{ animationDelay: `${i * 75}ms` }}
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-[#2563EB] mt-1.5 shrink-0" />
                  <span>{reason}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Bagian yang Perlu Diperbaiki */}
          <div className="bg-white border border-[#D9E2F2] rounded-[20px] p-4 space-y-2.5">
            <h2 className="text-sm font-bold text-[#14284B]">Bagian yang Perlu Diperbaiki</h2>
            {auditResult.fixes.length === 0 ? (
              <p className="text-xs text-[#16A34A] font-semibold">
                Tidak ada perbaikan mendesak. Naskah sudah siap untuk dipublikasikan.
              </p>
            ) : (
              <ol className="space-y-2 text-xs text-[#0F1B33] leading-relaxed">
                {auditResult.fixes.map((fix, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="w-5 h-5 rounded-md bg-[#E8F0FE] text-[#2563EB] text-[11px] font-bold flex items-center justify-center shrink-0 tabular-nums">
                      {idx + 1}
                    </span>
                    <span className="pt-0.5">{fix}</span>
                  </li>
                ))}
              </ol>
            )}
          </div>

          {/* Rincian Skor */}
          <div className="bg-white border border-[#D9E2F2] rounded-[20px] p-4 space-y-3">
            <h2 className="text-sm font-bold text-[#14284B]">Rincian Skor</h2>
            <div className="divide-y divide-[#D9E2F2]/70">
              {auditResult.breakdown.map((row) => (
                <div
                  key={row.id}
                  className="py-2.5 first:pt-0 last:pb-0 flex items-center justify-between gap-2"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    {row.status === 'ok' ? (
                      <CheckCircle2 className="w-4 h-4 text-[#16A34A] shrink-0" />
                    ) : row.status === 'warn' ? (
                      <AlertTriangle className="w-4 h-4 text-[#F59E0B] shrink-0" />
                    ) : (
                      <XCircle className="w-4 h-4 text-[#DC2626] shrink-0" />
                    )}
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-[#14284B] truncate">
                        {row.label}
                      </p>
                      <p className="text-[11px] text-[#64748B] truncate">{row.detail}</p>
                    </div>
                  </div>
                  <span className="text-xs font-bold text-[#14284B] tabular-nums shrink-0">
                    {row.score}/{row.maxScore}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="space-y-2.5 pt-1">
            <button
              type="button"
              onClick={handleSaveToHistory}
              disabled={isAlreadySaved}
              className={`w-full h-12 rounded-2xl text-sm font-bold flex items-center justify-center gap-2 pc-interactive ${
                isAlreadySaved
                  ? 'bg-[#E7F6EC] text-[#16A34A] border border-[#16A34A]/25'
                  : 'bg-[#2563EB] text-white hover:bg-[#1D4ED8]'
              }`}
            >
              <BookmarkCheck className="w-4 h-4" />
              {isAlreadySaved ? 'Tersimpan di Riwayat' : 'Simpan ke Riwayat'}
            </button>

            <button
              type="button"
              onClick={() => navigate('/media')}
              className="w-full h-12 rounded-2xl bg-[#E8F0FE] text-[#14284B] text-sm font-bold flex items-center justify-center gap-2 hover:bg-[#DCE8FD] pc-interactive"
            >
              <Newspaper className="w-4 h-4 text-[#2563EB]" />
              Cari Media Publikasi
            </button>

            <div className="flex items-center justify-center gap-4 pt-1">
              <button
                type="button"
                onClick={handleResetAudit}
                className="h-10 px-4 text-xs font-bold text-[#2563EB] hover:underline"
              >
                Mulai Audit Baru
              </button>
              <button
                type="button"
                onClick={() => navigate('/beranda')}
                className="h-10 px-4 text-xs font-semibold text-[#64748B] hover:text-[#14284B]"
              >
                Selesai
              </button>
            </div>
          </div>
        </section>
      )}
      </div>

      {/* Modals */}
      <ManageRefsModal
        open={refsModalOpen}
        refs={refs}
        onClose={() => setRefsModalOpen(false)}
        onSaveRefs={(next) => {
          setRefs(next);
          saveOfficialRefs(next);
        }}
      />

      <ManageDictModal
        open={dictModalOpen}
        nonStandard={nonStandardDict}
        forbidden={forbiddenWords}
        onClose={() => setDictModalOpen(false)}
        onSaveNonStandard={(next) => {
          setNonStandardDict(next);
          saveNonStandardDict(next);
        }}
        onSaveForbidden={(next) => {
          setForbiddenWords(next);
          saveForbiddenWords(next);
        }}
      />
    </div>
  );
};
