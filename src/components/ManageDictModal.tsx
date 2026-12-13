import React, { useState } from 'react';
import { Pencil, Plus, Trash2, X } from 'lucide-react';
import { DictEntry, ForbiddenWord } from '../types/presscheck';

interface ManageDictModalProps {
  open: boolean;
  nonStandard: DictEntry[];
  forbidden: ForbiddenWord[];
  onClose: () => void;
  onSaveNonStandard: (next: DictEntry[]) => void;
  onSaveForbidden: (next: ForbiddenWord[]) => void;
}

export const ManageDictModal: React.FC<ManageDictModalProps> = ({
  open,
  nonStandard,
  forbidden,
  onClose,
  onSaveNonStandard,
  onSaveForbidden,
}) => {
  const [tab, setTab] = useState<'tidak_baku' | 'terlarang'>('tidak_baku');

  // Non-standard form state
  const [editDictId, setEditDictId] = useState<string | null>(null);
  const [tidakBaku, setTidakBaku] = useState('');
  const [baku, setBaku] = useState('');

  // Forbidden form state
  const [editForbId, setEditForbId] = useState<string | null>(null);
  const [kataTerlarang, setKataTerlarang] = useState('');
  const [saranTerlarang, setSaranTerlarang] = useState('');
  const [replacementWord, setReplacementWord] = useState('');

  const [error, setError] = useState('');

  if (!open) return null;

  const resetForms = () => {
    setEditDictId(null);
    setTidakBaku('');
    setBaku('');
    setEditForbId(null);
    setKataTerlarang('');
    setSaranTerlarang('');
    setReplacementWord('');
    setError('');
  };

  const handleSubmitNonStd = (e: React.FormEvent) => {
    e.preventDefault();
    const nb = tidakBaku.trim().toLowerCase();
    const bk = baku.trim();
    if (!nb || !bk) {
      setError('Kata tidak baku dan kata baku wajib diisi.');
      return;
    }
    if (editDictId) {
      onSaveNonStandard(
        nonStandard.map((d) =>
          d.id === editDictId ? { ...d, tidakBaku: nb, baku: bk } : d
        )
      );
    } else {
      onSaveNonStandard([
        { id: `dict-${Date.now()}`, tidakBaku: nb, baku: bk },
        ...nonStandard,
      ]);
    }
    resetForms();
  };

  const handleSubmitForbidden = (e: React.FormEvent) => {
    e.preventDefault();
    const kt = kataTerlarang.trim().toLowerCase();
    const sr = saranTerlarang.trim();
    const rw = replacementWord.trim();
    if (!kt || !sr) {
      setError('Kata dan saran pengganti wajib diisi.');
      return;
    }
    if (editForbId) {
      onSaveForbidden(
        forbidden.map((f) =>
          f.id === editForbId
            ? {
                ...f,
                kata: kt,
                saran: sr,
                replacementWord: rw || undefined,
              }
            : f
        )
      );
    } else {
      onSaveForbidden([
        {
          id: `forb-${Date.now()}`,
          kata: kt,
          saran: sr,
          alasan: 'Kata yang tidak disarankan untuk publikasi resmi.',
          replacementWord: rw || undefined,
        },
        ...forbidden,
      ]);
    }
    resetForms();
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#0F1B33]/45 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-3">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="kelola-kamus-title"
        className="w-full max-w-[410px] max-h-[88dvh] bg-white rounded-[22px] border border-[#D9E2F2] flex flex-col overflow-hidden shadow-2xl"
      >
        <div className="px-4 py-3.5 border-b border-[#D9E2F2] flex items-center justify-between">
          <div>
            <h2 id="kelola-kamus-title" className="text-base font-bold text-[#14284B]">
              Kelola Kamus Diksi
            </h2>
            <p className="text-xs text-[#64748B]">
              Tambah, ubah, atau hapus kata tidak baku dan kata tidak disarankan.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal kamus"
            className="w-10 h-10 rounded-xl flex items-center justify-center text-[#64748B] hover:bg-[#F5F7FB]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Segmented tabs */}
        <div className="px-4 pt-3">
          <div className="grid grid-cols-2 gap-1 p-1 bg-[#F5F7FB] rounded-xl border border-[#D9E2F2]">
            <button
              type="button"
              onClick={() => {
                setTab('tidak_baku');
                setError('');
              }}
              className={`h-9 rounded-lg text-xs font-bold transition-colors ${
                tab === 'tidak_baku'
                  ? 'bg-white text-[#14284B] shadow-xs'
                  : 'text-[#64748B] hover:text-[#0F1B33]'
              }`}
            >
              Tidak Baku ({nonStandard.length})
            </button>
            <button
              type="button"
              onClick={() => {
                setTab('terlarang');
                setError('');
              }}
              className={`h-9 rounded-lg text-xs font-bold transition-colors ${
                tab === 'terlarang'
                  ? 'bg-white text-[#14284B] shadow-xs'
                  : 'text-[#64748B] hover:text-[#0F1B33]'
              }`}
            >
              Tidak Disarankan ({forbidden.length})
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {tab === 'tidak_baku' ? (
            <>
              <form
                onSubmit={handleSubmitNonStd}
                className="bg-[#F5F7FB] border border-[#D9E2F2] rounded-2xl p-3.5 space-y-2.5"
              >
                <p className="text-xs font-bold text-[#14284B]">
                  {editDictId ? 'Ubah Pasangan Kata' : 'Tambah Kata Tidak Baku'}
                </p>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={tidakBaku}
                    onChange={(e) => setTidakBaku(e.target.value)}
                    placeholder="Tidak baku (cth: analisa)"
                    className="h-10 px-3 rounded-xl bg-white border border-[#D9E2F2] text-xs text-[#0F1B33] focus:outline-none focus:border-[#2563EB]"
                  />
                  <input
                    type="text"
                    value={baku}
                    onChange={(e) => setBaku(e.target.value)}
                    placeholder="Baku (cth: analisis)"
                    className="h-10 px-3 rounded-xl bg-white border border-[#D9E2F2] text-xs text-[#0F1B33] focus:outline-none focus:border-[#2563EB]"
                  />
                </div>
                {error && <p className="text-xs font-medium text-[#DC2626]">{error}</p>}
                <div className="flex gap-2">
                  {editDictId && (
                    <button
                      type="button"
                      onClick={resetForms}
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
                    {editDictId ? 'Simpan Perubahan' : 'Tambah Kata'}
                  </button>
                </div>
              </form>

              <div className="space-y-2">
                {nonStandard.map((d) => (
                  <div
                    key={d.id}
                    className="px-3 py-2.5 rounded-xl border border-[#D9E2F2] bg-white flex items-center justify-between gap-2"
                  >
                    <div className="text-xs min-w-0">
                      <span className="font-semibold text-[#B45309]">{d.tidakBaku}</span>
                      <span className="mx-1.5 text-[#64748B]">→</span>
                      <span className="font-bold text-[#14284B]">{d.baku}</span>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          setEditDictId(d.id);
                          setTidakBaku(d.tidakBaku);
                          setBaku(d.baku);
                        }}
                        aria-label={`Ubah ${d.tidakBaku}`}
                        className="w-8 h-8 rounded-lg flex items-center justify-center text-[#2563EB] hover:bg-[#E8F0FE]"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          onSaveNonStandard(nonStandard.filter((item) => item.id !== d.id))
                        }
                        aria-label={`Hapus ${d.tidakBaku}`}
                        className="w-8 h-8 rounded-lg flex items-center justify-center text-[#DC2626] hover:bg-[#FDE8E8]"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <>
              <form
                onSubmit={handleSubmitForbidden}
                className="bg-[#F5F7FB] border border-[#D9E2F2] rounded-2xl p-3.5 space-y-2.5"
              >
                <p className="text-xs font-bold text-[#14284B]">
                  {editForbId ? 'Ubah Kata Tidak Disarankan' : 'Tambah Kata Tidak Disarankan'}
                </p>
                <input
                  type="text"
                  value={kataTerlarang}
                  onChange={(e) => setKataTerlarang(e.target.value)}
                  placeholder="Kata terlarang/hiperbolis (cth: terbaik)"
                  className="w-full h-10 px-3 rounded-xl bg-white border border-[#D9E2F2] text-xs text-[#0F1B33] focus:outline-none focus:border-[#2563EB]"
                />
                <input
                  type="text"
                  value={saranTerlarang}
                  onChange={(e) => setSaranTerlarang(e.target.value)}
                  placeholder="Saran/penjelasan (cth: gunakan data pendukung)"
                  className="w-full h-10 px-3 rounded-xl bg-white border border-[#D9E2F2] text-xs text-[#0F1B33] focus:outline-none focus:border-[#2563EB]"
                />
                <input
                  type="text"
                  value={replacementWord}
                  onChange={(e) => setReplacementWord(e.target.value)}
                  placeholder="Kata pengganti cepat (opsional, cth: unggulan)"
                  className="w-full h-10 px-3 rounded-xl bg-white border border-[#D9E2F2] text-xs text-[#0F1B33] focus:outline-none focus:border-[#2563EB]"
                />
                {error && <p className="text-xs font-medium text-[#DC2626]">{error}</p>}
                <div className="flex gap-2">
                  {editForbId && (
                    <button
                      type="button"
                      onClick={resetForms}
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
                    {editForbId ? 'Simpan Perubahan' : 'Tambah Kata'}
                  </button>
                </div>
              </form>

              <div className="space-y-2">
                {forbidden.map((f) => (
                  <div
                    key={f.id}
                    className="p-3 rounded-xl border border-[#D9E2F2] bg-white flex items-start justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-[#DC2626]">{f.kata}</p>
                      <p className="text-[11px] text-[#64748B] mt-0.5">
                        Saran: {f.saran}
                      </p>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          setEditForbId(f.id);
                          setKataTerlarang(f.kata);
                          setSaranTerlarang(f.saran);
                          setReplacementWord(f.replacementWord || '');
                        }}
                        aria-label={`Ubah ${f.kata}`}
                        className="w-8 h-8 rounded-lg flex items-center justify-center text-[#2563EB] hover:bg-[#E8F0FE]"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          onSaveForbidden(forbidden.filter((item) => item.id !== f.id))
                        }
                        aria-label={`Hapus ${f.kata}`}
                        className="w-8 h-8 rounded-lg flex items-center justify-center text-[#DC2626] hover:bg-[#FDE8E8]"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
