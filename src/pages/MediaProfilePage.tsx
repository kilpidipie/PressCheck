import React, { useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Eye,
  Heart,
  Info,
  MessageSquare,
  Share2,
  TrendingUp,
} from 'lucide-react';
import { PageHeader } from '../components/PageHeader';
import { MediaScale } from '../types/presscheck';
import {
  calculateWorthIt,
  formatCompactNumber,
  formatRupiah,
} from '../utils/auditEngine';
import { getMediaList } from '../utils/storage';

const TARGET_SCALES: MediaScale[] = ['Lokal', 'Regional', 'Nasional'];

export const MediaProfilePage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const media = useMemo(
    () => getMediaList().find((m) => m.id === id),
    [id]
  );

  const [targetScale, setTargetScale] = useState<MediaScale>(
    media?.skala || 'Nasional'
  );

  const worthIt = useMemo(() => {
    if (!media) return null;
    return calculateWorthIt(media, targetScale);
  }, [media, targetScale]);

  if (!media || !worthIt) {
    return (
      <div className="px-4 pt-6 text-center space-y-3">
        <p className="text-base font-bold text-[#14284B]">Media tidak ditemukan</p>
        <p className="text-xs text-[#64748B]">
          Data media mungkin telah dihapus dari daftar referensi lokal.
        </p>
        <button
          type="button"
          onClick={() => navigate('/media')}
          className="h-10 px-4 rounded-xl bg-[#2563EB] text-white text-xs font-bold"
        >
          Kembali ke Daftar Media
        </button>
      </div>
    );
  }

  const toneClasses =
    worthIt.tone === 'green'
      ? 'bg-[#E7F6EC] text-[#16A34A]'
      : worthIt.tone === 'blue'
      ? 'bg-[#E8F0FE] text-[#2563EB]'
      : worthIt.tone === 'amber'
      ? 'bg-[#FEF3C7] text-[#B45309]'
      : 'bg-[#FDE8E8] text-[#DC2626]';

  return (
    <div className="pb-6 space-y-4">
      <PageHeader
        title="Profil Media"
        subtitle={media.nama}
        onBack={() => navigate('/media')}
        backLabel="Kembali ke Media"
        rightSlot={
          <span className="px-2.5 py-1 rounded-lg bg-white/12 border border-white/20 backdrop-blur-[8px] text-[10px] font-bold tracking-wide text-[#5EEAD4]">
            SIMULASI
          </span>
        }
      />

      <div className="px-4 space-y-4">
      {/* Media Header Card */}
      <section className="bg-white border border-[#D9E2F2] rounded-[20px] p-4 space-y-3.5 shadow-[0_2px_10px_rgba(20,40,75,0.04)]">
        <div className="flex items-start gap-3">
          <div
            className="w-12 h-12 rounded-2xl flex items-center justify-center text-white text-base font-bold shrink-0"
            style={{ backgroundColor: media.warnaAvatar }}
          >
            {media.inisial}
          </div>
          <div className="min-w-0">
            <h2 className="text-base font-bold text-[#14284B]">{media.nama}</h2>
            <p className="text-xs text-[#64748B] mt-0.5">
              {media.kategori} · Skala {media.skala}
            </p>
          </div>
        </div>

        <p className="text-xs text-[#0F1B33] leading-relaxed">{media.deskripsi}</p>

        <div className="grid grid-cols-2 gap-2.5 pt-1">
          <div className="bg-[#F5F7FB] rounded-xl p-3">
            <p className="text-[11px] text-[#64748B]">Kisaran Harga</p>
            <p className="text-xs font-bold text-[#14284B] tabular-nums mt-0.5">
              {formatRupiah(media.hargaMin)} – {formatRupiah(media.hargaMax)}
            </p>
          </div>
          <div className="bg-[#F5F7FB] rounded-xl p-3">
            <p className="text-[11px] text-[#64748B]">Pembaca / Bulan</p>
            <p className="text-xs font-bold text-[#14284B] tabular-nums mt-0.5">
              {formatCompactNumber(media.pembacaPerBulan)} (simulasi)
            </p>
          </div>
          <div className="bg-[#F5F7FB] rounded-xl p-3">
            <p className="text-[11px] text-[#64748B]">Estimasi Jangkauan / Artikel</p>
            <p className="text-xs font-bold text-[#14284B] tabular-nums mt-0.5">
              {formatCompactNumber(media.estimasiJangkauan)} pembaca
            </p>
          </div>
          <div className="bg-[#F5F7FB] rounded-xl p-3">
            <p className="text-[11px] text-[#64748B]">Engagement Rate</p>
            <p className="text-xs font-bold text-[#14284B] tabular-nums mt-0.5">
              {media.engagementRate !== null
                ? `${media.engagementRate}%`
                : 'Data belum tersedia'}
            </p>
          </div>
        </div>

        <div className="flex items-center justify-between text-xs pt-1 border-t border-[#D9E2F2]/70">
          <span className="text-[#64748B]">Tingkat Popularitas</span>
          <span className="font-bold text-[#14284B]">{media.popularitas}</span>
        </div>
      </section>

      {/* Analisis Worth It Card */}
      <section className="bg-white border border-[#D9E2F2] rounded-[20px] p-4 space-y-3.5 shadow-[0_2px_10px_rgba(20,40,75,0.04)]">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-[#2563EB]" />
            <h2 className="text-sm font-bold text-[#14284B]">Analisis Worth It</h2>
          </div>
          <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${toneClasses}`}>
            {worthIt.label}
          </span>
        </div>

        {/* Target Reach Selector */}
        <div className="space-y-1.5">
          <p className="text-[11px] font-semibold text-[#64748B]">
            Tujuan Jangkauan Publikasi Anda
          </p>
          <div className="grid grid-cols-3 gap-1 p-1 bg-[#F5F7FB] rounded-xl border border-[#D9E2F2]">
            {TARGET_SCALES.map((sc) => (
              <button
                key={sc}
                type="button"
                onClick={() => setTargetScale(sc)}
                className={`h-8 rounded-lg text-xs font-bold transition-colors ${
                  targetScale === sc
                    ? 'bg-white text-[#2563EB] shadow-xs'
                    : 'text-[#64748B] hover:text-[#14284B]'
                }`}
              >
                {sc}
              </button>
            ))}
          </div>
        </div>

        {/* Score Banner */}
        <div className="bg-[#14284B] text-white rounded-2xl p-4 flex items-center justify-between gap-3">
          <div>
            <p className="text-[11px] text-slate-300">Skor Nilai Publikasi</p>
            <p className="text-xs text-slate-200 mt-0.5 tabular-nums">
              Acuan {formatRupiah(worthIt.hargaAcuan)} · {formatRupiah(worthIt.biayaPer1k)}/1rb
            </p>
          </div>
          <div className="text-right shrink-0">
            <span className="font-sora text-3xl font-extrabold tabular-nums">
              {worthIt.totalScore}
            </span>
            <span className="text-xs text-slate-300">/100</span>
          </div>
        </div>

        {/* Component Breakdown */}
        <div className="divide-y divide-[#D9E2F2]/70">
          {worthIt.components.map((c) => (
            <div key={c.id} className="py-2.5 first:pt-0 last:pb-0 space-y-1">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-[#14284B]">
                  {c.label}{' '}
                  <span className="font-medium text-[#64748B] tabular-nums">
                    ({c.skipped ? 'dilewati' : `bobot ${c.weight}%`})
                  </span>
                </span>
                <span className="font-bold text-[#2563EB] tabular-nums">
                  {c.skipped ? '—' : `${c.rawScore}/100`}
                </span>
              </div>
              <p className="text-[11px] text-[#64748B]">{c.detail}</p>
            </div>
          ))}
        </div>

        <p className="text-[11px] text-[#64748B] leading-relaxed bg-[#F5F7FB] rounded-xl p-2.5">
          Perkiraan berdasarkan data simulasi, tidak menjamin hasil publikasi.
        </p>
      </section>

      {/* Contoh Berita Simulasi */}
      <section className="bg-white border border-[#D9E2F2] rounded-[20px] p-4 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-[#14284B]">Contoh Berita</h2>
          <span className="text-[11px] font-semibold text-[#0E7C86]">
            Contoh simulasi
          </span>
        </div>

        <div className="space-y-2.5">
          {media.contohBerita.map((news) => (
            <div
              key={news.id}
              className="p-3 rounded-xl bg-[#F5F7FB] border border-[#D9E2F2] space-y-2"
            >
              <p className="text-xs font-bold text-[#14284B] leading-snug">
                {news.judul}
              </p>
              <p className="text-[11px] text-[#64748B]">{news.tanggal} · Contoh simulasi</p>
              <div className="grid grid-cols-4 gap-1 text-[11px] text-[#0F1B33] tabular-nums pt-1">
                <span className="flex items-center gap-1">
                  <Eye className="w-3.5 h-3.5 text-[#64748B]" />
                  {formatCompactNumber(news.views)}
                </span>
                <span className="flex items-center gap-1">
                  <Heart className="w-3.5 h-3.5 text-[#64748B]" />
                  {formatCompactNumber(news.likes)}
                </span>
                <span className="flex items-center gap-1">
                  <MessageSquare className="w-3.5 h-3.5 text-[#64748B]" />
                  {news.komentar}
                </span>
                <span className="flex items-center gap-1">
                  <Share2 className="w-3.5 h-3.5 text-[#64748B]" />
                  {news.shares}
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Simulation Notice */}
      <div className="bg-[#E8F0FE]/70 border border-[#D9E2F2] rounded-xl px-3 py-2.5 flex items-start gap-2">
        <Info className="w-4 h-4 text-[#2563EB] shrink-0 mt-0.5" />
        <p className="text-[11px] text-[#14284B] leading-relaxed">
          Data harga dan engagement adalah data simulasi/referensi manual, bukan data resmi media.
        </p>
      </div>
      </div>
    </div>
  );
};
