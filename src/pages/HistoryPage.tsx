import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  CheckCircle2,
  ClipboardCheck,
  History,
  Search,
  Trash2,
  X,
  XCircle,
} from 'lucide-react';
import { PageHeader } from '../components/PageHeader';
import { SavedAudit } from '../types/presscheck';
import { deleteAuditFromHistory, getAuditHistory } from '../utils/storage';

function formatTanggalID(iso: string): string {
  try {
    return new Intl.DateTimeFormat('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export const HistoryPage: React.FC = () => {
  const navigate = useNavigate();
  const [items, setItems] = useState<SavedAudit[]>(() => getAuditHistory());
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<SavedAudit | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (i) =>
        i.judul.toLowerCase().includes(q) ||
        i.platformNama.toLowerCase().includes(q) ||
        i.status.toLowerCase().includes(q)
    );
  }, [items, search]);

  const handleDelete = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const next = deleteAuditFromHistory(id);
    setItems(next);
    if (selected?.id === id) setSelected(null);
  };

  const getBadgeStyle = (status: SavedAudit['status']) => {
    if (status === 'Layak Rilis') return 'bg-[#E7F6EC] text-[#16A34A]';
    if (status === 'Perlu Revisi') return 'bg-[#FEF3C7] text-[#B45309]';
    return 'bg-[#FDE8E8] text-[#DC2626]';
  };

  return (
    <div className="pb-6 space-y-4">
      <PageHeader
        title="Riwayat Pemeriksaan"
        subtitle="Hasil audit naskah yang tersimpan di perangkat Anda"
      />

      <div className="px-4 space-y-4">
      {items.length > 0 && (
        <div className="relative">
          <Search className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari judul atau platform..."
            className="w-full h-11 pl-10 pr-3.5 rounded-xl bg-white border border-[#D9E2F2] text-sm text-[#0F1B33] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#2563EB]"
          />
        </div>
      )}

      {items.length === 0 ? (
        <div className="bg-white border border-[#D9E2F2] rounded-[20px] p-7 text-center space-y-3 mt-4">
          <div className="w-14 h-14 rounded-2xl bg-[#E8F0FE] text-[#2563EB] flex items-center justify-center mx-auto">
            <History className="w-7 h-7" />
          </div>
          <h2 className="text-base font-bold text-[#14284B]">
            Belum Ada Riwayat Audit
          </h2>
          <p className="text-xs text-[#64748B] leading-relaxed">
            Setelah selesai memeriksa naskah, tekan tombol &ldquo;Simpan ke Riwayat&rdquo; untuk menyimpannya di sini.
          </p>
          <button
            type="button"
            onClick={() => navigate('/audit')}
            className="mt-2 w-full h-11 rounded-xl bg-[#2563EB] text-white text-xs font-bold flex items-center justify-center gap-1.5 hover:bg-[#1D4ED8]"
          >
            <ClipboardCheck className="w-4 h-4" />
            Mulai Audit Naskah
          </button>
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white border border-[#D9E2F2] rounded-[20px] p-6 text-center space-y-2">
          <p className="text-sm font-bold text-[#14284B]">Tidak ada hasil cocok</p>
          <p className="text-xs text-[#64748B]">Coba kata kunci judul yang lain.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((item) => (
            <div
              key={item.id}
              onClick={() => setSelected(item)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') setSelected(item);
              }}
              className="bg-white border border-[#D9E2F2] rounded-[20px] p-4 shadow-[0_2px_10px_rgba(20,40,75,0.04)] hover:border-[#2563EB]/40 pc-interactive cursor-pointer space-y-2.5"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <h2 className="text-sm font-bold text-[#14284B] line-clamp-2">
                    {item.judul}
                  </h2>
                  <p className="text-[11px] text-[#64748B] mt-1">
                    {formatTanggalID(item.tanggalISO)} · {item.platformNama}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={(e) => handleDelete(item.id, e)}
                  aria-label={`Hapus riwayat ${item.judul}`}
                  className="w-9 h-9 rounded-xl flex items-center justify-center text-[#DC2626] hover:bg-[#FDE8E8] shrink-0"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              <div className="flex items-center justify-between pt-1 border-t border-[#D9E2F2]/70">
                <span
                  className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${getBadgeStyle(
                    item.status
                  )}`}
                >
                  {item.status}
                </span>
                <span className="font-sora text-sm font-extrabold text-[#14284B] tabular-nums">
                  Skor {item.skor}
                  <span className="text-xs font-medium text-[#64748B]">/100</span>
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
      </div>

      {/* Detail Modal */}
      {selected && (
        <div className="fixed inset-0 z-50 bg-[#0F1B33]/45 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-3">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="detail-riwayat-title"
            className="w-full max-w-[410px] max-h-[88dvh] bg-white rounded-[22px] border border-[#D9E2F2] flex flex-col overflow-hidden shadow-2xl"
          >
            <div className="px-4 py-3.5 border-b border-[#D9E2F2] flex items-start justify-between gap-2">
              <div className="min-w-0">
                <h2
                  id="detail-riwayat-title"
                  className="text-sm font-bold text-[#14284B] leading-snug"
                >
                  {selected.judul}
                </h2>
                <p className="text-[11px] text-[#64748B] mt-0.5">
                  {formatTanggalID(selected.tanggalISO)} · {selected.platformNama}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="Tutup detail riwayat"
                className="w-9 h-9 rounded-xl flex items-center justify-center text-[#64748B] hover:bg-[#F5F7FB] shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {/* Score summary */}
              <div className="bg-[#F5F7FB] border border-[#D9E2F2] rounded-2xl p-3.5 flex items-center justify-between">
                <div>
                  <span
                    className={`inline-block px-2.5 py-1 rounded-full text-[11px] font-bold ${getBadgeStyle(
                      selected.status
                    )}`}
                  >
                    {selected.status}
                  </span>
                  <p className="text-[11px] text-[#64748B] mt-1.5 tabular-nums">
                    {selected.charCount} / {selected.batasKarakter} karakter
                  </p>
                </div>
                <div className="text-right">
                  <span className="font-sora text-3xl font-extrabold text-[#14284B] tabular-nums">
                    {selected.skor}
                  </span>
                  <span className="text-xs text-[#64748B]">/100</span>
                </div>
              </div>

              {/* Breakdown */}
              <div className="space-y-2">
                <p className="text-xs font-bold text-[#14284B]">Rincian Skor</p>
                <div className="bg-white border border-[#D9E2F2] rounded-2xl divide-y divide-[#D9E2F2]/70 px-3">
                  {selected.breakdown.map((row) => (
                    <div
                      key={row.id}
                      className="py-2.5 flex items-center justify-between gap-2 text-xs"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        {row.status === 'ok' ? (
                          <CheckCircle2 className="w-4 h-4 text-[#16A34A] shrink-0" />
                        ) : row.status === 'warn' ? (
                          <AlertTriangle className="w-4 h-4 text-[#F59E0B] shrink-0" />
                        ) : (
                          <XCircle className="w-4 h-4 text-[#DC2626] shrink-0" />
                        )}
                        <div className="min-w-0">
                          <p className="font-bold text-[#14284B] truncate">{row.label}</p>
                          <p className="text-[11px] text-[#64748B] truncate">{row.detail}</p>
                        </div>
                      </div>
                      <span className="font-bold text-[#14284B] tabular-nums shrink-0">
                        {row.score}/{row.maxScore}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Reasons */}
              <div className="space-y-1.5">
                <p className="text-xs font-bold text-[#14284B]">Alasan Penilaian</p>
                <ul className="space-y-1.5 text-xs text-[#0F1B33]">
                  {selected.reasons.map((r, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#2563EB] mt-1.5 shrink-0" />
                      <span>{r}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Fixes */}
              {selected.fixes.length > 0 && (
                <div className="space-y-1.5">
                  <p className="text-xs font-bold text-[#14284B]">
                    Bagian yang Perlu Diperbaiki
                  </p>
                  <ol className="space-y-1.5 text-xs text-[#0F1B33] list-decimal pl-4">
                    {selected.fixes.map((f, idx) => (
                      <li key={idx}>{f}</li>
                    ))}
                  </ol>
                </div>
              )}

              {/* Saved Draft Text */}
              <div className="space-y-1.5">
                <p className="text-xs font-bold text-[#14284B]">Isi Naskah Tersimpan</p>
                <div className="bg-[#F5F7FB] border border-[#D9E2F2] rounded-xl p-3 text-xs text-[#0F1B33] leading-relaxed whitespace-pre-wrap">
                  {selected.naskah}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
