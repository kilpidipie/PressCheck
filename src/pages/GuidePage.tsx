import React from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2, AlertTriangle, XCircle, Info } from 'lucide-react';
import { PageHeader } from '../components/PageHeader';

const STEPS = [
  {
    num: '01',
    title: 'Masukkan Judul & Naskah',
    desc: 'Ketik atau tempel siaran pers, berita, pengumuman, maupun caption media sosial hingga 5.000 karakter. Anda juga dapat memuat contoh naskah.',
  },
  {
    num: '02',
    title: 'Periksa Kelengkapan 5W+1H',
    desc: 'PressCheck mendeteksi unsur What, Who, When, Where, Why, dan How secara otomatis. Anda tetap dapat menyesuaikan status tiap unsur secara manual.',
  },
  {
    num: '03',
    title: 'Verifikasi Nama, Gelar & Jabatan',
    desc: 'Naskah dicocokkan dengan daftar acuan resmi agar tidak terjadi salah eja gelar akademik maupun jabatan narasumber.',
  },
  {
    num: '04',
    title: 'Saring Diksi & Kata Terlarang',
    desc: 'Kata tidak baku serta klaim hiperbolis seperti "terbaik" atau "viral" ditandai langsung dengan saran pengganti yang bisa diterapkan sekali klik.',
  },
  {
    num: '05',
    title: 'Sesuaikan Batas Karakter Platform',
    desc: 'Pilih tujuan publikasi (Media Online, Instagram, TikTok, X, LinkedIn, Facebook, Threads) dan sesuaikan batas karakternya bila diperlukan.',
  },
  {
    num: '06',
    title: 'Tinjau Skor & Cari Media',
    desc: 'Dapatkan skor kesiapan 0–100 beserta poin perbaikan, simpan ke Riwayat, lalu cari media publikasi yang sesuai anggaran di tab Media.',
  },
];

export const GuidePage: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="pb-6 space-y-5">
      <PageHeader
        title="Panduan Penggunaan"
        subtitle="Cara memakai PressCheck dengan maksimal"
        onBack={() => navigate(-1)}
      />

      <div className="px-4 space-y-5">
      {/* Step-by-step */}
      <section className="bg-white border border-[#D9E2F2] rounded-[20px] p-4 space-y-4">
        <h2 className="text-sm font-bold text-[#14284B]">Alur Pemeriksaan 6 Langkah</h2>
        <div className="space-y-3.5">
          {STEPS.map((s) => (
            <div key={s.num} className="flex gap-3">
              <span className="w-7 h-7 rounded-lg bg-[#E8F0FE] text-[#2563EB] text-xs font-bold flex items-center justify-center shrink-0 tabular-nums">
                {s.num}
              </span>
              <div>
                <h3 className="text-sm font-bold text-[#0F1B33]">{s.title}</h3>
                <p className="text-xs text-[#64748B] leading-relaxed mt-0.5">{s.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Arti Status Kelayakan */}
      <section className="bg-white border border-[#D9E2F2] rounded-[20px] p-4 space-y-3">
        <h2 className="text-sm font-bold text-[#14284B]">Arti Status Kelayakan</h2>

        <div className="rounded-xl bg-[#E7F6EC] p-3 flex items-start gap-2.5">
          <CheckCircle2 className="w-5 h-5 text-[#16A34A] shrink-0 mt-0.5" />
          <div>
            <p className="text-xs font-bold text-[#16A34A]">Layak Rilis (Skor 85–100)</p>
            <p className="text-xs text-[#0F1B33] mt-0.5 leading-relaxed">
              Seluruh komponen utama terpenuhi dan tidak ada kesalahan penulisan nama, gelar, atau jabatan resmi.
            </p>
          </div>
        </div>

        <div className="rounded-xl bg-[#FEF3C7] p-3 flex items-start gap-2.5">
          <AlertTriangle className="w-5 h-5 text-[#D97706] shrink-0 mt-0.5" />
          <div>
            <p className="text-xs font-bold text-[#B45309]">Perlu Revisi (Skor 60–84)</p>
            <p className="text-xs text-[#0F1B33] mt-0.5 leading-relaxed">
              Naskah cukup informatif, tetapi masih terdapat diksi tidak baku, klaim hiperbolis, atau kesalahan nama/jabatan (skor 85+ dengan kesalahan nama juga berstatus Perlu Revisi).
            </p>
          </div>
        </div>

        <div className="rounded-xl bg-[#FDE8E8] p-3 flex items-start gap-2.5">
          <XCircle className="w-5 h-5 text-[#DC2626] shrink-0 mt-0.5" />
          <div>
            <p className="text-xs font-bold text-[#DC2626]">Belum Layak Rilis (Skor &lt; 60)</p>
            <p className="text-xs text-[#0F1B33] mt-0.5 leading-relaxed">
              Banyak unsur berita belum lengkap, penulisan narasumber keliru, atau panjang naskah melampaui batas platform.
            </p>
          </div>
        </div>
      </section>

      {/* Ringkasan Rumus Skor */}
      <section className="bg-white border border-[#D9E2F2] rounded-[20px] p-4 space-y-3">
        <h2 className="text-sm font-bold text-[#14284B]">Ringkasan Bobot Skor (0–100)</h2>
        <div className="divide-y divide-[#D9E2F2]/70 text-xs">
          <div className="py-2.5 flex items-center justify-between gap-2">
            <span className="font-semibold text-[#0F1B33]">Kelengkapan 5W+1H</span>
            <span className="font-bold text-[#14284B] tabular-nums">Maks. 25 poin</span>
          </div>
          <div className="py-2.5 flex items-center justify-between gap-2">
            <span className="font-semibold text-[#0F1B33]">Nama, Jabatan &amp; Gelar</span>
            <span className="font-bold text-[#14284B] tabular-nums">Maks. 25 poin (-8/kesalahan)</span>
          </div>
          <div className="py-2.5 flex items-center justify-between gap-2">
            <span className="font-semibold text-[#0F1B33]">Ketepatan Diksi</span>
            <span className="font-bold text-[#14284B] tabular-nums">Maks. 30 poin (-4/temuan)</span>
          </div>
          <div className="py-2.5 flex items-center justify-between gap-2">
            <span className="font-semibold text-[#0F1B33]">Batas Karakter Platform</span>
            <span className="font-bold text-[#14284B] tabular-nums">20 / 10 / 0 poin</span>
          </div>
        </div>
      </section>

      {/* Catatan Simulasi */}
      <section className="bg-[#E8F0FE] border border-[#D9E2F2] rounded-[18px] p-4 flex items-start gap-2.5">
        <Info className="w-5 h-5 text-[#2563EB] shrink-0 mt-0.5" />
        <p className="text-xs text-[#14284B] leading-relaxed">
          <strong>Catatan Data Simulasi:</strong> Seluruh daftar media, tarif publikasi, pembaca bulanan, dan tingkat engagement pada fitur Media merupakan data simulasi atau referensi manual untuk latihan perencanaan publikasi, bukan data tarif resmi dari media terkait.
        </p>
      </section>

      <button
        type="button"
        onClick={() => navigate('/audit')}
        className="w-full h-12 rounded-2xl bg-[#2563EB] text-white text-sm font-bold hover:bg-[#1D4ED8] pc-interactive"
      >
        Mulai Audit Naskah Sekarang
      </button>
      </div>
    </div>
  );
};
