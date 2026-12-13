import React, { useState } from 'react';
import { Pencil, Plus, Trash2, X } from 'lucide-react';
import { OfficialReference } from '../types/presscheck';

interface ManageRefsModalProps {
  open: boolean;
  refs: OfficialReference[];
  onClose: () => void;
  onSaveRefs: (next: OfficialReference[]) => void;
}

export const ManageRefsModal: React.FC<ManageRefsModalProps> = ({
  open,
  refs,
  onClose,
  onSaveRefs,
}) => {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [namaInti, setNamaInti] = useState('');
  const [namaLengkapGelar, setNamaLengkapGelar] = useState('');
  const [jabatan, setJabatan] = useState('');
  const [error, setError] = useState('');

  if (!open) return null;

  const resetForm = () => {
    setEditingId(null);
    setNamaInti('');
    setNamaLengkapGelar('');
    setJabatan('');
    setError('');
  };

  const handleEdit = (item: OfficialReference) => {
    setEditingId(item.id);
    setNamaInti(item.namaInti);
    setNamaLengkapGelar(item.namaLengkapGelar);
    setJabatan(item.jabatan);
    setError('');
  };

  const handleDelete = (id: string) => {
    onSaveRefs(refs.filter((r) => r.id !== id));
    if (editingId === id) resetForm();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const core = namaInti.trim();
    const full = namaLengkapGelar.trim();
    const role = jabatan.trim();

    if (!core || !full || !role) {
      setError('Semua kolom acuan resmi wajib diisi.');
      return;
    }

    if (editingId) {
      onSaveRefs(
        refs.map((r) =>
          r.id === editingId
            ? { ...r, namaInti: core, namaLengkapGelar: full, jabatan: role }
            : r
        )
      );
    } else {
      onSaveRefs([
        {
          id: `ref-${Date.now()}`,
          namaInti: core,
          namaLengkapGelar: full,
          jabatan: role,
        },
        ...refs,
      ]);
    }
    resetForm();
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#0F1B33]/45 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-3">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="kelola-acuan-title"
        className="w-full max-w-[410px] max-h-[88dvh] bg-white rounded-[22px] border border-[#D9E2F2] flex flex-col overflow-hidden shadow-2xl"
      >
        {/* Header */}
        <div className="px-4 py-3.5 border-b border-[#D9E2F2] flex items-center justify-between">
          <div>
            <h2 id="kelola-acuan-title" className="text-base font-bold text-[#14284B]">
              Kelola Acuan Resmi
            </h2>
            <p className="text-xs text-[#64748B]">
              Tambah, ubah, atau hapus daftar nama, gelar, dan jabatan resmi.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal acuan"
            className="w-10 h-10 rounded-xl flex items-center justify-center text-[#64748B] hover:bg-[#F5F7FB]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          <form
            onSubmit={handleSubmit}
            className="bg-[#F5F7FB] border border-[#D9E2F2] rounded-2xl p-3.5 space-y-2.5"
          >
            <p className="text-xs font-bold text-[#14284B]">
              {editingId ? 'Ubah Data Acuan' : 'Tambah Data Acuan Baru'}
            </p>
            <input
              type="text"
              value={namaInti}
              onChange={(e) => setNamaInti(e.target.value)}
              placeholder="Nama inti (cth: Budi Santoso)"
              className="w-full h-10 px-3 rounded-xl bg-white border border-[#D9E2F2] text-xs text-[#0F1B33] focus:outline-none focus:border-[#2563EB]"
            />
            <input
              type="text"
              value={namaLengkapGelar}
              onChange={(e) => setNamaLengkapGelar(e.target.value)}
              placeholder="Nama lengkap & gelar (cth: Dr. Budi Santoso, M.Si.)"
              className="w-full h-10 px-3 rounded-xl bg-white border border-[#D9E2F2] text-xs text-[#0F1B33] focus:outline-none focus:border-[#2563EB]"
            />
            <input
              type="text"
              value={jabatan}
              onChange={(e) => setJabatan(e.target.value)}
              placeholder="Jabatan resmi (cth: Dekan Fakultas Ilmu Sosial)"
              className="w-full h-10 px-3 rounded-xl bg-white border border-[#D9E2F2] text-xs text-[#0F1B33] focus:outline-none focus:border-[#2563EB]"
            />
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
                {editingId ? 'Simpan Perubahan' : 'Tambah Acuan'}
              </button>
            </div>
          </form>

          {/* List */}
          <div className="space-y-2">
            <p className="text-xs font-bold text-[#64748B]">
              Daftar Acuan ({refs.length})
            </p>
            {refs.length === 0 ? (
              <p className="text-xs text-[#64748B] text-center py-6 bg-[#F5F7FB] rounded-xl">
                Belum ada data acuan resmi.
              </p>
            ) : (
              refs.map((item) => (
                <div
                  key={item.id}
                  className="p-3 rounded-xl border border-[#D9E2F2] bg-white flex items-start justify-between gap-2"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-[#14284B] truncate">
                      {item.namaLengkapGelar}
                    </p>
                    <p className="text-[11px] text-[#64748B] mt-0.5">
                      Inti: {item.namaInti} · {item.jabatan}
                    </p>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleEdit(item)}
                      aria-label={`Ubah ${item.namaInti}`}
                      className="w-9 h-9 rounded-lg flex items-center justify-center text-[#2563EB] hover:bg-[#E8F0FE]"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(item.id)}
                      aria-label={`Hapus ${item.namaInti}`}
                      className="w-9 h-9 rounded-lg flex items-center justify-center text-[#DC2626] hover:bg-[#FDE8E8]"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
