import React, { useState } from 'react';
import { Pencil, Plus, Trash2, X } from 'lucide-react';
import { MEDIA_CATEGORIES } from '../data/seedData';
import { MediaItem, MediaScale, PopularityLevel } from '../types/presscheck';
import { formatRupiah } from '../utils/auditEngine';

interface ManageMediaModalProps {
  open: boolean;
  mediaList: MediaItem[];
  onClose: () => void;
  onSaveMediaList: (next: MediaItem[]) => void;
}

const AVATAR_COLORS = ['#14284B', '#2563EB', '#0E7C86', '#047857', '#6D28D9', '#B45309'];

function makeInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return name.trim().slice(0, 2).toUpperCase() || 'MD';
}

export const ManageMediaModal: React.FC<ManageMediaModalProps> = ({
  open,
  mediaList,
  onClose,
  onSaveMediaList,
}) => {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [nama, setNama] = useState('');
  const [kategori, setKategori] = useState(MEDIA_CATEGORIES[0]);
  const [skala, setSkala] = useState<MediaScale>('Regional');
  const [deskripsi, setDeskripsi] = useState('');
  const [hargaMin, setHargaMin] = useState('300000');
  const [hargaMax, setHargaMax] = useState('500000');
  const [pembaca, setPembaca] = useState('500000');
  const [jangkauan, setJangkauan] = useState('15000');
  const [engagement, setEngagement] = useState('3.2');
  const [popularitas, setPopularitas] = useState<PopularityLevel>('Menengah');
  const [error, setError] = useState('');

  if (!open) return null;

  const resetForm = () => {
    setEditingId(null);
    setNama('');
    setKategori(MEDIA_CATEGORIES[0]);
    setSkala('Regional');
    setDeskripsi('');
    setHargaMin('300000');
    setHargaMax('500000');
    setPembaca('500000');
    setJangkauan('15000');
    setEngagement('3.2');
    setPopularitas('Menengah');
    setError('');
  };

  const handleEdit = (m: MediaItem) => {
    setEditingId(m.id);
    setNama(m.nama);
    setKategori(m.kategori);
    setSkala(m.skala);
    setDeskripsi(m.deskripsi);
    setHargaMin(String(m.hargaMin));
    setHargaMax(String(m.hargaMax));
    setPembaca(String(m.pembacaPerBulan));
    setJangkauan(String(m.estimasiJangkauan));
    setEngagement(m.engagementRate === null ? '' : String(m.engagementRate));
    setPopularitas(m.popularitas);
    setError('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const min = Number(hargaMin);
    const max = Number(hargaMax);
    const monthly = Number(pembaca);
    const reach = Number(jangkauan);
    const er = engagement.trim() === '' ? null : Number(engagement);

    if (!nama.trim() || !deskripsi.trim()) {
      setError('Nama dan deskripsi media wajib diisi.');
      return;
    }
    if (!Number.isFinite(min) || !Number.isFinite(max) || min <= 0 || max < min) {
      setError('Kisaran harga tidak valid.');
      return;
    }
    if (!Number.isFinite(monthly) || monthly <= 0 || !Number.isFinite(reach) || reach <= 0) {
      setError('Angka pembaca dan jangkauan harus lebih dari 0.');
      return;
    }
    if (er !== null && (!Number.isFinite(er) || er < 0 || er > 100)) {
      setError('Engagement rate harus antara 0 sampai 100 atau dikosongkan.');
      return;
    }

    if (editingId) {
      onSaveMediaList(
        mediaList.map((item) =>
          item.id === editingId
            ? {
                ...item,
                nama: nama.trim(),
                inisial: makeInitials(nama),
                kategori,
                skala,
                deskripsi: deskripsi.trim(),
                hargaMin: min,
                hargaMax: max,
                pembacaPerBulan: monthly,
                estimasiJangkauan: reach,
                engagementRate: er,
                popularitas,
              }
            : item
        )
      );
    } else {
      const color = AVATAR_COLORS[mediaList.length % AVATAR_COLORS.length];
      const newMedia: MediaItem = {
        id: `m-${Date.now()}`,
        nama: nama.trim(),
        inisial: makeInitials(nama),
        warnaAvatar: color,
        kategori,
        skala,
        deskripsi: deskripsi.trim(),
        hargaMin: min,
        hargaMax: max,
        pembacaPerBulan: monthly,
        estimasiJangkauan: reach,
        engagementRate: er,
        popularitas,
        contohBerita: [
          {
            id: `cn-${Date.now()}-1`,
            judul: `Kolaborasi Publikasi Program Baru Bersama ${nama.trim()}`,
            tanggal: '10 Nov 2025',
            views: Math.round(reach * 0.9),
            likes: Math.round(reach * 0.03),
            komentar: 35,
            shares: 120,
          },
          {
            id: `cn-${Date.now()}-2`,
            judul: `Liputan Kegiatan Komunitas dan Edukasi Masyarakat`,
            tanggal: '22 Nov 2025',
            views: Math.round(reach * 0.8),
            likes: Math.round(reach * 0.025),
            komentar: 24,
            shares: 90,
          },
        ],
      };
      onSaveMediaList([newMedia, ...mediaList]);
    }
    resetForm();
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#0F1B33]/45 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-3">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="kelola-media-title"
        className="w-full max-w-[410px] max-h-[90dvh] bg-white rounded-[22px] border border-[#D9E2F2] flex flex-col overflow-hidden shadow-2xl"
      >
        <div className="px-4 py-3.5 border-b border-[#D9E2F2] flex items-center justify-between">
          <div>
            <h2 id="kelola-media-title" className="text-base font-bold text-[#14284B]">
              Kelola Data Media (Simulasi)
            </h2>
            <p className="text-xs text-[#64748B]">
              Tambah, ubah, atau hapus referensi media di perangkat ini.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal media"
            className="w-10 h-10 rounded-xl flex items-center justify-center text-[#64748B] hover:bg-[#F5F7FB]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          <form
            onSubmit={handleSubmit}
            className="bg-[#F5F7FB] border border-[#D9E2F2] rounded-2xl p-3.5 space-y-2.5"
          >
            <p className="text-xs font-bold text-[#14284B]">
              {editingId ? 'Ubah Data Media' : 'Tambah Media Baru'}
            </p>
            <input
              type="text"
              value={nama}
              onChange={(e) => setNama(e.target.value)}
              placeholder="Nama media (cth: Warta Kampus Timur)"
              className="w-full h-10 px-3 rounded-xl bg-white border border-[#D9E2F2] text-xs text-[#0F1B33]"
            />
            <div className="grid grid-cols-2 gap-2">
              <select
                value={kategori}
                onChange={(e) => setKategori(e.target.value)}
                className="h-10 px-2.5 rounded-xl bg-white border border-[#D9E2F2] text-xs text-[#0F1B33]"
              >
                {MEDIA_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              <select
                value={skala}
                onChange={(e) => setSkala(e.target.value as MediaScale)}
                className="h-10 px-2.5 rounded-xl bg-white border border-[#D9E2F2] text-xs text-[#0F1B33]"
              >
                <option value="Lokal">Lokal</option>
                <option value="Regional">Regional</option>
                <option value="Nasional">Nasional</option>
              </select>
            </div>
            <textarea
              rows={2}
              value={deskripsi}
              onChange={(e) => setDeskripsi(e.target.value)}
              placeholder="Deskripsi singkat media..."
              className="w-full p-2.5 rounded-xl bg-white border border-[#D9E2F2] text-xs text-[#0F1B33]"
            />
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[10px] font-semibold text-[#64748B] mb-1">
                  Harga Min (Rp)
                </label>
                <input
                  type="number"
                  value={hargaMin}
                  onChange={(e) => setHargaMin(e.target.value)}
                  className="w-full h-9 px-2.5 rounded-lg bg-white border border-[#D9E2F2] text-xs tabular-nums"
                />
              </div>
              <div>
                <label className="block text-[10px] font-semibold text-[#64748B] mb-1">
                  Harga Maks (Rp)
                </label>
                <input
                  type="number"
                  value={hargaMax}
                  onChange={(e) => setHargaMax(e.target.value)}
                  className="w-full h-9 px-2.5 rounded-lg bg-white border border-[#D9E2F2] text-xs tabular-nums"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[10px] font-semibold text-[#64748B] mb-1">
                  Pembaca/Bulan
                </label>
                <input
                  type="number"
                  value={pembaca}
                  onChange={(e) => setPembaca(e.target.value)}
                  className="w-full h-9 px-2.5 rounded-lg bg-white border border-[#D9E2F2] text-xs tabular-nums"
                />
              </div>
              <div>
                <label className="block text-[10px] font-semibold text-[#64748B] mb-1">
                  Jangkauan/Artikel
                </label>
                <input
                  type="number"
                  value={jangkauan}
                  onChange={(e) => setJangkauan(e.target.value)}
                  className="w-full h-9 px-2.5 rounded-lg bg-white border border-[#D9E2F2] text-xs tabular-nums"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[10px] font-semibold text-[#64748B] mb-1">
                  Engagement % (opsional)
                </label>
                <input
                  type="number"
                  step="0.1"
                  value={engagement}
                  onChange={(e) => setEngagement(e.target.value)}
                  placeholder="Kosong = belum tersedia"
                  className="w-full h-9 px-2.5 rounded-lg bg-white border border-[#D9E2F2] text-xs tabular-nums"
                />
              </div>
              <div>
                <label className="block text-[10px] font-semibold text-[#64748B] mb-1">
                  Popularitas
                </label>
                <select
                  value={popularitas}
                  onChange={(e) => setPopularitas(e.target.value as PopularityLevel)}
                  className="w-full h-9 px-2.5 rounded-lg bg-white border border-[#D9E2F2] text-xs"
                >
                  <option value="Tinggi">Tinggi</option>
                  <option value="Menengah">Menengah</option>
                  <option value="Rendah">Rendah</option>
                </select>
              </div>
            </div>
            {error && <p className="text-xs font-medium text-[#DC2626]">{error}</p>}
            <div className="flex gap-2 pt-1">
              {editingId && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="h-10 px-3 rounded-xl border border-[#D9E2F2] bg-white text-xs font-semibold text-[#64748B]"
                >
                  Batal
                </button>
              )}
              <button
                type="submit"
                className="flex-1 h-10 rounded-xl bg-[#2563EB] text-white text-xs font-bold flex items-center justify-center gap-1.5 hover:bg-[#1D4ED8]"
              >
                <Plus className="w-4 h-4" />
                {editingId ? 'Simpan Perubahan' : 'Tambah Media'}
              </button>
            </div>
          </form>

          {/* Media List */}
          <div className="space-y-2">
            <p className="text-xs font-bold text-[#64748B]">
              Daftar Media ({mediaList.length})
            </p>
            {mediaList.map((m) => (
              <div
                key={m.id}
                className="p-3 rounded-xl border border-[#D9E2F2] bg-white flex items-center justify-between gap-2"
              >
                <div className="min-w-0">
                  <p className="text-xs font-bold text-[#14284B] truncate">{m.nama}</p>
                  <p className="text-[11px] text-[#64748B] truncate">
                    {m.skala} · {formatRupiah(m.hargaMin)}–{formatRupiah(m.hargaMax)}
                  </p>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleEdit(m)}
                    aria-label={`Ubah ${m.nama}`}
                    className="w-8 h-8 rounded-lg flex items-center justify-center text-[#2563EB] hover:bg-[#E8F0FE]"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onSaveMediaList(mediaList.filter((item) => item.id !== m.id));
                      if (editingId === m.id) resetForm();
                    }}
                    aria-label={`Hapus ${m.nama}`}
                    className="w-8 h-8 rounded-lg flex items-center justify-center text-[#DC2626] hover:bg-[#FDE8E8]"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
