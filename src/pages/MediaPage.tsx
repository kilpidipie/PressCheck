import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Info, Search, Settings2 } from 'lucide-react';
import { ManageMediaModal } from '../components/ManageMediaModal';
import { PageHeader } from '../components/PageHeader';
import { BUDGET_OPTIONS, MEDIA_CATEGORIES } from '../data/seedData';
import { MediaItem, MediaScale } from '../types/presscheck';
import { formatCompactNumber, formatRupiah } from '../utils/auditEngine';
import { getMediaList, saveMediaList } from '../utils/storage';

const SCALE_FILTERS: Array<'Semua' | MediaScale> = [
  'Semua',
  'Lokal',
  'Regional',
  'Nasional',
];

export const MediaPage: React.FC = () => {
  const navigate = useNavigate();
  const [mediaList, setMediaList] = useState<MediaItem[]>(() => getMediaList());
  const [search, setSearch] = useState('');
  const [scaleFilter, setScaleFilter] = useState<'Semua' | MediaScale>('Semua');
  const [categoryFilter, setCategoryFilter] = useState<string>('Semua');
  const [budgetFilter, setBudgetFilter] = useState<string>('Semua');
  const [manageOpen, setManageOpen] = useState(false);

  const dynamicCategories = useMemo(() => {
    const set = new Set<string>(MEDIA_CATEGORIES);
    mediaList.forEach((m) => set.add(m.kategori));
    return Array.from(set);
  }, [mediaList]);

  const filteredMedia = useMemo(() => {
    const q = search.trim().toLowerCase();
    const selectedBudget = BUDGET_OPTIONS.find((b) => b.id === budgetFilter);

    return mediaList.filter((m) => {
      if (q && !m.nama.toLowerCase().includes(q) && !m.kategori.toLowerCase().includes(q)) {
        return false;
      }
      if (scaleFilter !== 'Semua' && m.skala !== scaleFilter) {
        return false;
      }
      if (categoryFilter !== 'Semua' && m.kategori !== categoryFilter) {
        return false;
      }
      if (selectedBudget) {
        const intersects =
          m.hargaMin <= selectedBudget.max && m.hargaMax >= selectedBudget.min;
        if (!intersects) return false;
      }
      return true;
    });
  }, [mediaList, search, scaleFilter, categoryFilter, budgetFilter]);

  return (
    <div className="pb-6 space-y-4">
      <PageHeader
        title="Rekomendasi Media"
        subtitle="Sesuaikan kanal publikasi dengan anggaran Anda"
        rightSlot={
          <button
            type="button"
            onClick={() => setManageOpen(true)}
            className="h-10 px-3 rounded-xl bg-white/12 border border-white/20 backdrop-blur-[8px] text-xs font-bold text-white flex items-center gap-1.5 hover:bg-white/20 pc-interactive shrink-0"
          >
            <Settings2 className="w-3.5 h-3.5 text-[#5EEAD4]" />
            Kelola
          </button>
        }
      />

      <div className="px-4 space-y-4">
      {/* Search */}
      <div className="relative">
        <Search className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Cari nama media..."
          className="w-full h-11 pl-10 pr-3.5 rounded-xl bg-white border border-[#D9E2F2] text-sm text-[#0F1B33] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#2563EB]"
        />
      </div>

      {/* Segmented Scale Filter */}
      <div className="grid grid-cols-4 gap-1 p-1 bg-white border border-[#D9E2F2] rounded-xl">
        {SCALE_FILTERS.map((sc) => {
          const active = scaleFilter === sc;
          return (
            <button
              key={sc}
              type="button"
              onClick={() => setScaleFilter(sc)}
              className={`h-9 rounded-lg text-xs font-bold transition-colors whitespace-nowrap ${
                active
                  ? 'bg-[#2563EB] text-white'
                  : 'text-[#64748B] hover:text-[#14284B]'
              }`}
            >
              {sc}
            </button>
          );
        })}
      </div>

      {/* Category & Budget Dropdowns */}
      <div className="grid grid-cols-2 gap-2.5">
        <select
          aria-label="Filter kategori"
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="h-10 px-3 rounded-xl bg-white border border-[#D9E2F2] text-xs font-semibold text-[#14284B] focus:outline-none focus:border-[#2563EB]"
        >
          <option value="Semua">Semua Kategori</option>
          {dynamicCategories.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter anggaran"
          value={budgetFilter}
          onChange={(e) => setBudgetFilter(e.target.value)}
          className="h-10 px-3 rounded-xl bg-white border border-[#D9E2F2] text-xs font-semibold text-[#14284B] focus:outline-none focus:border-[#2563EB]"
        >
          <option value="Semua">Semua Anggaran</option>
          {BUDGET_OPTIONS.map((b) => (
            <option key={b.id} value={b.id}>
              {b.label}
            </option>
          ))}
        </select>
      </div>

      {/* Count + SIMULASI Badge */}
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs font-bold text-[#14284B] tabular-nums">
          {filteredMedia.length} media ditemukan
        </p>
        <span className="px-2 py-0.5 rounded-md bg-[#E8F0FE] text-[#2563EB] text-[10px] font-bold tracking-wide">
          SIMULASI
        </span>
      </div>

      {/* Simulation Notice */}
      <div className="bg-[#E8F0FE]/70 border border-[#D9E2F2] rounded-xl px-3 py-2.5 flex items-start gap-2">
        <Info className="w-4 h-4 text-[#2563EB] shrink-0 mt-0.5" />
        <p className="text-[11px] text-[#14284B] leading-relaxed">
          Data harga dan engagement adalah data simulasi/referensi manual, bukan data resmi media.
        </p>
      </div>

      {/* Media Cards */}
      {filteredMedia.length === 0 ? (
        <div className="bg-white border border-[#D9E2F2] rounded-[20px] p-6 text-center space-y-2">
          <p className="text-sm font-bold text-[#14284B]">Media tidak ditemukan</p>
          <p className="text-xs text-[#64748B]">
            Coba ubah kata kunci pencarian atau pilih rentang anggaran lain.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearch('');
              setScaleFilter('Semua');
              setCategoryFilter('Semua');
              setBudgetFilter('Semua');
            }}
            className="mt-2 h-9 px-4 rounded-xl bg-[#E8F0FE] text-[#2563EB] text-xs font-bold"
          >
            Reset Filter
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredMedia.map((m) => (
            <article
              key={m.id}
              className="bg-white border border-[#D9E2F2] rounded-[20px] p-4 shadow-[0_2px_10px_rgba(20,40,75,0.04)] space-y-3"
            >
              <div className="flex items-start gap-3">
                <div
                  className="w-11 h-11 rounded-xl flex items-center justify-center text-white text-sm font-bold shrink-0"
                  style={{ backgroundColor: m.warnaAvatar }}
                >
                  {m.inisial}
                </div>
                <div className="min-w-0 flex-1">
                  <h2 className="text-sm font-bold text-[#14284B] truncate">{m.nama}</h2>
                  <p className="text-xs text-[#64748B] mt-0.5">
                    {m.kategori} · {m.skala}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 bg-[#F5F7FB] rounded-xl p-2.5 text-xs">
                <div>
                  <p className="text-[10px] text-[#64748B]">Kisaran Harga</p>
                  <p className="font-bold text-[#14284B] tabular-nums mt-0.5">
                    {formatRupiah(m.hargaMin)}–{formatRupiah(m.hargaMax)}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] text-[#64748B]">Pembaca / Bulan (simulasi)</p>
                  <p className="font-bold text-[#0E7C86] tabular-nums mt-0.5">
                    {formatCompactNumber(m.pembacaPerBulan)}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => navigate(`/media/${m.id}`)}
                className="w-full h-10 rounded-xl bg-[#E8F0FE] text-[#2563EB] text-xs font-bold flex items-center justify-center gap-1.5 hover:bg-[#DCE8FD] pc-interactive"
              >
                Lihat Profil
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </article>
          ))}
        </div>
      )}
      </div>

      <ManageMediaModal
        open={manageOpen}
        mediaList={mediaList}
        onClose={() => setManageOpen(false)}
        onSaveMediaList={(next) => {
          setMediaList(next);
          saveMediaList(next);
        }}
      />
    </div>
  );
};
