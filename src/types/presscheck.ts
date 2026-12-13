export type MediaScale = 'Lokal' | 'Regional' | 'Nasional';

export type PopularityLevel = 'Tinggi' | 'Menengah' | 'Rendah';

export type AuditStatus = 'Layak Rilis' | 'Perlu Revisi' | 'Belum Layak Rilis';

export type FiveWKey = 'what' | 'who' | 'when' | 'where' | 'why' | 'how';

export interface FiveWItem {
  key: FiveWKey;
  label: string;
  question: string;
  met: boolean;
  evidence: string;
  manualOverride?: boolean;
}

export type FiveWOneHState = Record<FiveWKey, FiveWItem>;

export interface OfficialReference {
  id: string;
  namaInti: string;
  namaLengkapGelar: string;
  jabatan: string;
}

export interface DictEntry {
  id: string;
  tidakBaku: string;
  baku: string;
}

export interface ForbiddenWord {
  id: string;
  kata: string;
  saran: string;
  alasan: string;
  replacementWord?: string;
}

export interface PlatformConfig {
  id: string;
  nama: string;
  batasKarakter: number;
}

export interface RefIssue {
  id: string;
  refId: string;
  namaInti: string;
  tipe: 'gelar' | 'jabatan';
  ditemukan: string;
  seharusnya: string;
  pesan: string;
}

export interface RefCheckResult {
  hasAnyDetected: boolean;
  detectedRefs: OfficialReference[];
  issues: RefIssue[];
  score: number;
  summary: string;
}

export interface DictionOccurrence {
  id: string;
  kata: string;
  matchedText: string;
  start: number;
  end: number;
  kategori: 'tidak_baku' | 'terlarang';
  saran: string;
  replacementWord?: string;
  alasan?: string;
}

export interface DictionGroupedFinding {
  kata: string;
  kategori: 'tidak_baku' | 'terlarang';
  count: number;
  saran: string;
  replacementWord?: string;
  alasan?: string;
}

export interface ScoreBreakdownRow {
  id: string;
  label: string;
  detail: string;
  score: number;
  maxScore: number;
  status: 'ok' | 'warn' | 'error';
}

export interface AuditResult {
  totalScore: number;
  status: AuditStatus;
  platform: PlatformConfig;
  charCount: number;
  wordCount: number;
  reasons: string[];
  fixes: string[];
  breakdown: ScoreBreakdownRow[];
  fiveWMetCount: number;
  refCheck: RefCheckResult;
  dictionOccurrences: DictionOccurrence[];
  dictionGrouped: DictionGroupedFinding[];
}

export interface SavedAudit {
  id: string;
  judul: string;
  naskah: string;
  tanggalISO: string;
  platformNama: string;
  batasKarakter: number;
  charCount: number;
  skor: number;
  status: AuditStatus;
  fiveWMetCount: number;
  refSummary: string;
  dictionCount: number;
  reasons: string[];
  fixes: string[];
  breakdown: ScoreBreakdownRow[];
}

export interface MediaExampleNews {
  id: string;
  judul: string;
  tanggal: string;
  views: number;
  likes: number;
  komentar: number;
  shares: number;
}

export interface MediaItem {
  id: string;
  nama: string;
  inisial: string;
  warnaAvatar: string;
  kategori: string;
  skala: MediaScale;
  deskripsi: string;
  hargaMin: number;
  hargaMax: number;
  pembacaPerBulan: number;
  estimasiJangkauan: number;
  engagementRate: number | null;
  popularitas: PopularityLevel;
  contohBerita: MediaExampleNews[];
}

export interface BudgetRangeOption {
  id: string;
  label: string;
  min: number;
  max: number;
}

export interface WorthItComponentScore {
  id: string;
  label: string;
  weight: number;
  rawScore: number;
  weightedContribution: number;
  detail: string;
  skipped?: boolean;
}

export interface WorthItResult {
  totalScore: number;
  label: 'Sangat worth it' | 'Worth it' | 'Cukup' | 'Kurang worth it';
  tone: 'green' | 'blue' | 'amber' | 'red';
  components: WorthItComponentScore[];
  hargaAcuan: number;
  biayaPer1k: number;
}
