import {
  AuditResult,
  AuditStatus,
  DictEntry,
  DictionGroupedFinding,
  DictionOccurrence,
  FiveWKey,
  FiveWOneHState,
  ForbiddenWord,
  MediaItem,
  MediaScale,
  OfficialReference,
  PlatformConfig,
  RefCheckResult,
  RefIssue,
  SavedAudit,
  ScoreBreakdownRow,
  WorthItComponentScore,
  WorthItResult,
} from '../types/presscheck';

const MONTHS_ID =
  'januari|februari|maret|april|mei|juni|juli|agustus|september|oktober|november|desember';
const DAYS_ID = 'senin|selasa|rabu|kamis|jumat|sabtu|minggu';

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function countWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}

export function detectFiveWOneH(
  judul: string,
  naskah: string,
  refs: OfficialReference[],
  previous?: FiveWOneHState
): FiveWOneHState {
  const fullText = `${judul} ${naskah}`.trim();

  // What: activity verbs or event nouns
  const whatRegex =
    /\b(menggelar|mengadakan|meluncurkan|mengumumkan|menyelenggarakan|meresmikan|membuka|menghadirkan|menyampaikan|mengikuti|seminar|lokakarya|workshop|pelatihan|konferensi|festival|kompetisi|lomba|kegiatan|acara|program|pengumuman|siaran\s+pers|rilis)\b/i;
  const whatMatch = fullText.match(whatRegex);

  // Who: named persons from refs, institutional titles, or capitalized multi-word names
  let whoEvidence = '';
  for (const ref of refs) {
    if (new RegExp(`\\b${escapeRegex(ref.namaInti)}\\b`, 'i').test(fullText)) {
      whoEvidence = ref.namaLengkapGelar;
      break;
    }
  }
  if (!whoEvidence) {
    const roleMatch = fullText.match(
      /\b(Universitas\s+[A-Z][a-zA-Z]+|Ketua\s+[A-Z][a-zA-Z]+|Dekan\s+[A-Z][a-zA-Z]+|Wakil\s+Rektor\s+[A-Z][a-zA-Z]+|Rektor\s+[A-Z][a-zA-Z]+|Kepala\s+Humas|Panitia|Mahasiswa|Masyarakat|Kementerian\s+[A-Z][a-zA-Z]+)\b/
    );
    if (roleMatch) {
      whoEvidence = roleMatch[0];
    } else {
      const nameMatch = naskah.match(/\b([A-Z][a-z]{2,}\s+[A-Z][a-z]{2,})\b/);
      if (nameMatch) whoEvidence = nameMatch[0];
    }
  }

  // When: date, month name, day name, or clock time
  const whenRegex = new RegExp(
    `(\\b\\d{1,2}\\s+(?:${MONTHS_ID})(?:\\s+\\d{4})?\\b|\\b(?:${DAYS_ID})(?:,\\s*\\d{1,2})?\\b|\\bpukul\\s+\\d{1,2}(?:[:.]\\d{2})?(?:\\s*(?:WIB|WITA|WIT))?\\b|\\b\\d{1,2}[:.]\\d{2}\\s*(?:WIB|WITA|WIT)\\b|\\b(?:hari\\s+ini|besok|lusa|bulan\\s+depan|tahun\\s+\\d{4})\\b)`,
    'i'
  );
  const whenMatch = fullText.match(whenRegex);

  // Where: preposition "di " followed by location/capitalized words or online/offline venue words
  const whereRegex =
    /\b(?:bertempat\s+di|berlokasi\s+di|di)\s+((?:Gedung|Kampus|Aula|Ruang|Hotel|Auditorium|Balai|Stadion|Lapangan|Kantor|Jakarta|Bandung|Surabaya|Yogyakarta|Semarang|Medan|Makassar|Malang|Solo|Denpasar|Portal|[A-Z][a-zA-Z]+)(?:\s+[A-Z0-9][a-zA-Z0-9]*){0,3})|\b(daring|luring|zoom|google\s+meet|secara\s+online)\b/i;
  const whereMatch = fullText.match(whereRegex);

  // Why: purpose/reason connectors
  const whyRegex =
    /\b(karena|sebab|untuk\s+(?:memperkuat|meningkatkan|mendorong|mengembangkan|memberikan|membantu|mengajak|menjawab)|agar|supaya|bertujuan|dalam\s+rangka|demi|guna)\b/i;
  const whyMatch = fullText.match(whyRegex);

  // How: manner/process connectors
  const howRegex =
    /\b(dengan\s+cara|melalui|lewat|menggunakan|bersama|secara\s+(?:luring|daring|langsung|terbuka|gratis)|pendaftaran\s+dibuka|menghadirkan|diskusi\s+interaktif|sesi\s+simulasi|tahapan)\b/i;
  const howMatch = fullText.match(howRegex);

  const buildItem = (
    key: FiveWKey,
    label: string,
    question: string,
    autoMet: boolean,
    evidence: string
  ) => {
    const prev = previous?.[key];
    if (prev?.manualOverride) {
      return {
        ...prev,
        evidence: evidence || prev.evidence,
      };
    }
    return {
      key,
      label,
      question,
      met: autoMet,
      evidence,
      manualOverride: false,
    };
  };

  return {
    what: buildItem(
      'what',
      'What (Apa)',
      'Apa kegiatan, informasi, atau pengumuman utama yang disampaikan?',
      Boolean(whatMatch),
      whatMatch ? `Terdeteksi: "${whatMatch[0]}"` : 'Belum terdeteksi kata kerja/topik acara'
    ),
    who: buildItem(
      'who',
      'Who (Siapa)',
      'Siapa penyelenggara, narasumber, atau pihak yang terlibat?',
      Boolean(whoEvidence),
      whoEvidence ? `Terdeteksi: "${whoEvidence}"` : 'Belum terdeteksi subjek/narasumber'
    ),
    when: buildItem(
      'when',
      'When (Kapan)',
      'Kapan waktu atau tanggal pelaksanaan kegiatan berlangsung?',
      Boolean(whenMatch),
      whenMatch ? `Terdeteksi: "${whenMatch[0]}"` : 'Belum terdeteksi keterangan waktu/tanggal'
    ),
    where: buildItem(
      'where',
      'Where (Di mana)',
      'Di mana lokasi atau kanal pelaksanaan kegiatan berlangsung?',
      Boolean(whereMatch),
      whereMatch ? `Terdeteksi: "${whereMatch[0]}"` : 'Belum terdeteksi lokasi atau platform'
    ),
    why: buildItem(
      'why',
      'Why (Mengapa)',
      'Mengapa kegiatan atau informasi ini penting dan diadakan?',
      Boolean(whyMatch),
      whyMatch ? `Terdeteksi: "${whyMatch[0]}"` : 'Belum terdeteksi alasan atau tujuan'
    ),
    how: buildItem(
      'how',
      'How (Bagaimana)',
      'Bagaimana mekanisme, alur pelaksanaan, atau cara pendaftarannya?',
      Boolean(howMatch),
      howMatch ? `Terdeteksi: "${howMatch[0]}"` : 'Belum terdeteksi cara atau mekanisme'
    ),
  };
}

const JABATAN_KEYWORDS = [
  'Ketua Panitia',
  'Ketua BEM',
  'Wakil Rektor Bidang Akademik',
  'Wakil Rektor',
  'Rektor',
  'Dekan Fakultas Ilmu Sosial',
  'Dekan',
  'Kepala Humas',
  'Sekretaris Lembaga',
  'Sekretaris',
  'Ketua',
  'Direktur',
  'Manajer',
  'Koordinator',
  'Humas',
];

export function verifyOfficialReferences(
  naskah: string,
  refs: OfficialReference[]
): RefCheckResult {
  const detectedRefs: OfficialReference[] = [];
  const issues: RefIssue[] = [];

  for (const ref of refs) {
    const corePattern = new RegExp(`\\b${escapeRegex(ref.namaInti)}\\b`, 'gi');
    const matches = [...naskah.matchAll(corePattern)];
    if (matches.length === 0) continue;

    detectedRefs.push(ref);

    // Check first occurrence (or all occurrences, deduplicating per type)
    let hasGelarIssue = false;
    let hasJabatanIssue = false;

    for (const match of matches) {
      const idx = match.index ?? 0;
      const beforeStart = Math.max(0, idx - 35);
      const afterEnd = Math.min(naskah.length, idx + ref.namaInti.length + 45);
      const localNameWindow = naskah.slice(beforeStart, afterEnd);

      // Check full name + degree match inside window
      if (!hasGelarIssue && !localNameWindow.includes(ref.namaLengkapGelar)) {
        hasGelarIssue = true;
        // Extract approximate phrase around the core name
        const tightStart = Math.max(0, idx - 15);
        const tightEnd = Math.min(naskah.length, idx + ref.namaInti.length + 22);
        const snippet = naskah
          .slice(tightStart, tightEnd)
          .replace(/^[^A-Za-z0-9]+|[^A-Za-z0-9.]+$/g, '')
          .trim();

        issues.push({
          id: `issue-gelar-${ref.id}`,
          refId: ref.id,
          namaInti: ref.namaInti,
          tipe: 'gelar',
          ditemukan: snippet || match[0],
          seharusnya: ref.namaLengkapGelar,
          pesan: `Penulisan nama & gelar "${ref.namaInti}" belum sesuai acuan. Gunakan "${ref.namaLengkapGelar}".`,
        });
      }

      // Check jabatan in sentence window around name
      const sentenceStart = Math.max(0, naskah.lastIndexOf('.', idx) + 1);
      const nextPeriod = naskah.indexOf('.', idx + ref.namaInti.length);
      const sentenceEnd = nextPeriod === -1 ? naskah.length : nextPeriod;
      const sentence = naskah.slice(sentenceStart, sentenceEnd);

      const expectedJabatanLower = ref.jabatan.toLowerCase();
      const hasExpectedJabatan = sentence.toLowerCase().includes(expectedJabatanLower);

      if (!hasJabatanIssue && !hasExpectedJabatan) {
        // Look for any conflicting role keyword in the same sentence near this name
        const clauseStart = Math.max(sentenceStart, idx - 80);
        const clauseEnd = Math.min(sentenceEnd, idx + ref.namaInti.length + 80);
        const clause = naskah.slice(clauseStart, clauseEnd);

        for (const kw of JABATAN_KEYWORDS) {
          if (kw.toLowerCase() === expectedJabatanLower) continue;
          const kwRegex = new RegExp(`\\b${escapeRegex(kw)}(?:\\s+[A-Z][a-zA-Z]+){0,3}`, 'i');
          const kwMatch = clause.match(kwRegex);
          if (kwMatch) {
            // Make sure this keyword isn't simply a substring of another detected official's expected jabatan in the same clause
            const belongsToOtherRef = refs.some(
              (other) =>
                other.id !== ref.id &&
                clause.toLowerCase().includes(other.namaInti.toLowerCase()) &&
                other.jabatan.toLowerCase().includes(kwMatch[0].toLowerCase())
            );
            if (!belongsToOtherRef && !expectedJabatanLower.includes(kwMatch[0].toLowerCase())) {
              hasJabatanIssue = true;
              issues.push({
                id: `issue-jabatan-${ref.id}`,
                refId: ref.id,
                namaInti: ref.namaInti,
                tipe: 'jabatan',
                ditemukan: kwMatch[0],
                seharusnya: ref.jabatan,
                pesan: `Jabatan untuk ${ref.namaInti} tertulis "${kwMatch[0]}", seharusnya "${ref.jabatan}".`,
              });
              break;
            }
          }
        }
      }
    }
  }

  const hasAnyDetected = detectedRefs.length > 0;
  const score = Math.max(0, 25 - issues.length * 8);

  let summary = 'Sesuai acuan';
  if (!hasAnyDetected) {
    summary = 'Tidak ada nama acuan terdeteksi';
  } else if (issues.length > 0) {
    summary = `${issues.length} ketidaksesuaian ditemukan`;
  }

  return {
    hasAnyDetected,
    detectedRefs,
    issues,
    score,
    summary,
  };
}

export function detectDiction(
  naskah: string,
  nonStandardDict: DictEntry[],
  forbiddenWords: ForbiddenWord[]
): { occurrences: DictionOccurrence[]; grouped: DictionGroupedFinding[] } {
  const candidates: DictionOccurrence[] = [];

  // Longest phrases first to avoid sub-match overlap (e.g. "gratis banget" vs "banget")
  const sortedNonStd = [...nonStandardDict].sort(
    (a, b) => b.tidakBaku.length - a.tidakBaku.length
  );
  const sortedForbidden = [...forbiddenWords].sort(
    (a, b) => b.kata.length - a.kata.length
  );

  for (const entry of sortedNonStd) {
    const term = entry.tidakBaku.trim();
    if (!term) continue;
    const regex = new RegExp(`(?<![\\p{L}\\p{N}])${escapeRegex(term)}(?![\\p{L}\\p{N}])`, 'giu');
    for (const m of naskah.matchAll(regex)) {
      const start = m.index ?? 0;
      const end = start + m[0].length;
      candidates.push({
        id: `occ-${start}-${end}`,
        kata: term.toLowerCase(),
        matchedText: m[0],
        start,
        end,
        kategori: 'tidak_baku',
        saran: entry.baku,
        replacementWord: entry.baku,
      });
    }
  }

  for (const item of sortedForbidden) {
    const term = item.kata.trim();
    if (!term) continue;
    const regex = new RegExp(`(?<![\\p{L}\\p{N}])${escapeRegex(term)}(?![\\p{L}\\p{N}])`, 'giu');
    for (const m of naskah.matchAll(regex)) {
      const start = m.index ?? 0;
      const end = start + m[0].length;
      candidates.push({
        id: `occ-${start}-${end}`,
        kata: term.toLowerCase(),
        matchedText: m[0],
        start,
        end,
        kategori: 'terlarang',
        saran: item.saran,
        replacementWord: item.replacementWord,
        alasan: item.alasan,
      });
    }
  }

  // Sort by start index, longest match first, and remove overlapping ranges
  candidates.sort((a, b) => a.start - b.start || b.end - a.end);
  const occurrences: DictionOccurrence[] = [];
  let lastEnd = -1;
  for (const occ of candidates) {
    if (occ.start >= lastEnd) {
      occurrences.push(occ);
      lastEnd = occ.end;
    }
  }

  // Group findings preserving first appearance order
  const map = new Map<string, DictionGroupedFinding>();
  for (const occ of occurrences) {
    const key = `${occ.kategori}:${occ.kata}`;
    const existing = map.get(key);
    if (existing) {
      existing.count += 1;
    } else {
      map.set(key, {
        kata: occ.kata,
        kategori: occ.kategori,
        count: 1,
        saran: occ.saran,
        replacementWord: occ.replacementWord,
        alasan: occ.alasan,
      });
    }
  }

  return {
    occurrences,
    grouped: Array.from(map.values()),
  };
}

export function applyDictionReplacement(
  naskah: string,
  targetWord: string,
  replacement: string
): string {
  const regex = new RegExp(
    `(?<![\\p{L}\\p{N}])${escapeRegex(targetWord)}(?![\\p{L}\\p{N}])`,
    'giu'
  );
  return naskah.replace(regex, (matched) => {
    // Preserve capitalization if the original started with uppercase
    if (matched[0] && matched[0] === matched[0].toUpperCase() && matched[0] !== matched[0].toLowerCase()) {
      return replacement.charAt(0).toUpperCase() + replacement.slice(1);
    }
    return replacement;
  });
}

export function calculateAuditResult(params: {
  judul: string;
  naskah: string;
  fiveW: FiveWOneHState;
  refs: OfficialReference[];
  nonStandardDict: DictEntry[];
  forbiddenWords: ForbiddenWord[];
  platform: PlatformConfig;
}): AuditResult {
  const { naskah, fiveW, refs, nonStandardDict, forbiddenWords, platform } = params;

  const fiveWItems = Object.values(fiveW);
  const fiveWMetCount = fiveWItems.filter((item) => item.met).length;
  const fiveWScore = Math.round((fiveWMetCount / 6) * 25);

  const refCheck = verifyOfficialReferences(naskah, refs);
  const refScore = refCheck.score;

  const { occurrences, grouped } = detectDiction(naskah, nonStandardDict, forbiddenWords);
  // Count each detected word occurrence (per prompt: "30 dikurangi 4 untuk setiap kata tidak baku atau terlarang yang terdeteksi")
  const dictionDetectedCount = occurrences.length;
  const dictionScore = Math.max(0, 30 - dictionDetectedCount * 4);

  const charCount = naskah.length;
  const wordCount = countWords(naskah);
  const limit = platform.batasKarakter;

  let charScore = 0;
  if (charCount <= limit) {
    charScore = 20;
  } else if (charCount <= Math.floor(limit * 1.1)) {
    charScore = 10;
  } else {
    charScore = 0;
  }

  const totalScore = fiveWScore + refScore + dictionScore + charScore;

  let status: AuditStatus = 'Belum Layak Rilis';
  if (totalScore >= 85 && refCheck.issues.length === 0) {
    status = 'Layak Rilis';
  } else if (totalScore >= 60) {
    status = 'Perlu Revisi';
  } else {
    status = 'Belum Layak Rilis';
  }

  // Build Reasons list
  const reasons: string[] = [];
  if (fiveWMetCount === 6) {
    reasons.push('Seluruh unsur 5W+1H dinyatakan lengkap.');
  } else {
    const missingLabels = fiveWItems
      .filter((i) => !i.met)
      .map((i) => i.label.split(' ')[0]);
    reasons.push(
      `${fiveWMetCount} dari 6 unsur 5W+1H terpenuhi (belum lengkap: ${missingLabels.join(', ')}).`
    );
  }

  if (!refCheck.hasAnyDetected) {
    reasons.push(
      'Tidak ada nama dari daftar acuan resmi yang terdeteksi dalam naskah (nilai penuh dengan catatan).'
    );
  } else if (refCheck.issues.length === 0) {
    reasons.push('Penulisan nama dan jabatan cocok dengan daftar acuan resmi.');
  } else {
    for (const iss of refCheck.issues) {
      reasons.push(iss.pesan);
    }
  }

  if (grouped.length === 0) {
    reasons.push('Tidak ditemukan kata tidak baku maupun kata yang tidak disarankan.');
  } else {
    for (const g of grouped) {
      const jenisLabel = g.kategori === 'tidak_baku' ? 'Kata tidak baku' : 'Kata tidak disarankan';
      reasons.push(`${jenisLabel} "${g.kata}" ditemukan ${g.count}x.`);
    }
  }

  if (charCount <= limit) {
    reasons.push(
      `Panjang naskah ${charCount} karakter masih dalam batas ${platform.nama} (${limit} karakter).`
    );
  } else if (charCount <= Math.floor(limit * 1.1)) {
    reasons.push(
      `Panjang naskah ${charCount} karakter melebihi batas ${platform.nama} (${limit} karakter) hingga 10%.`
    );
  } else {
    reasons.push(
      `Panjang naskah ${charCount} karakter melampaui batas ${platform.nama} (${limit} karakter) lebih dari 10%.`
    );
  }

  // Build Fixes list
  const fixes: string[] = [];
  for (const item of fiveWItems) {
    if (!item.met) {
      fixes.push(`Lengkapi unsur ${item.label}: ${item.question}`);
    }
  }
  for (const iss of refCheck.issues) {
    fixes.push(
      iss.tipe === 'gelar'
        ? `Sesuaikan penulisan "${iss.ditemukan}" menjadi "${iss.seharusnya}"`
        : `Sesuaikan jabatan ${iss.namaInti} dari "${iss.ditemukan}" menjadi "${iss.seharusnya}"`
    );
  }
  for (const g of grouped) {
    fixes.push(`Ganti "${g.kata}" dengan "${g.saran}"`);
  }
  if (charCount > limit) {
    fixes.push(
      `Ringkas naskah sebanyak ${charCount - limit} karakter agar sesuai batas ${platform.nama} (${limit} karakter)`
    );
  }

  const breakdown: ScoreBreakdownRow[] = [
    {
      id: '5w1h',
      label: 'Kelengkapan 5W+1H',
      detail: `${fiveWMetCount}/6 unsur`,
      score: fiveWScore,
      maxScore: 25,
      status: fiveWMetCount === 6 ? 'ok' : fiveWMetCount >= 4 ? 'warn' : 'error',
    },
    {
      id: 'ref',
      label: 'Nama, Jabatan & Gelar',
      detail: refCheck.summary,
      score: refScore,
      maxScore: 25,
      status: refCheck.issues.length === 0 ? 'ok' : 'error',
    },
    {
      id: 'diksi',
      label: 'Ketepatan Diksi',
      detail:
        dictionDetectedCount === 0
          ? 'Sesuai kaidah'
          : `${dictionDetectedCount} kata terdeteksi`,
      score: dictionScore,
      maxScore: 30,
      status: dictionDetectedCount === 0 ? 'ok' : dictionDetectedCount <= 5 ? 'warn' : 'error',
    },
    {
      id: 'karakter',
      label: 'Batas Karakter',
      detail: `${charCount}/${limit} karakter`,
      score: charScore,
      maxScore: 20,
      status: charScore === 20 ? 'ok' : charScore === 10 ? 'warn' : 'error',
    },
  ];

  return {
    totalScore,
    status,
    platform,
    charCount,
    wordCount,
    reasons,
    fixes,
    breakdown,
    fiveWMetCount,
    refCheck,
    dictionOccurrences: occurrences,
    dictionGrouped: grouped,
  };
}

function tokenizeNormalized(text: string): Set<string> {
  const words = text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 2);
  return new Set(words);
}

export function findHighSimilarityInHistory(
  judul: string,
  naskah: string,
  history: SavedAudit[]
): { matchedTitle: string; percentage: number } | null {
  if (!naskah.trim() || history.length === 0) return null;
  const currentSet = tokenizeNormalized(`${judul} ${naskah}`);
  if (currentSet.size === 0) return null;

  let highestPct = 0;
  let highestTitle = '';

  for (const item of history) {
    const savedSet = tokenizeNormalized(`${item.judul} ${item.naskah}`);
    if (savedSet.size === 0) continue;

    let intersection = 0;
    for (const w of currentSet) {
      if (savedSet.has(w)) intersection += 1;
    }
    const union = currentSet.size + savedSet.size - intersection;
    if (union === 0) continue;

    const pct = Math.round((intersection / union) * 100);
    if (pct > highestPct) {
      highestPct = pct;
      highestTitle = item.judul;
    }
  }

  if (highestPct > 60) {
    return {
      matchedTitle: highestTitle,
      percentage: highestPct,
    };
  }
  return null;
}

export function formatRupiah(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatCompactNumber(num: number): string {
  if (num >= 1_000_000) {
    const jt = num / 1_000_000;
    return `${Number.isInteger(jt) ? jt : jt.toFixed(1).replace('.', ',')} jt`;
  }
  if (num >= 1_000) {
    const rb = num / 1_000;
    return `${Number.isInteger(rb) ? rb : rb.toFixed(1).replace('.', ',')} rb`;
  }
  return num.toLocaleString('id-ID');
}

export function calculateWorthIt(
  media: MediaItem,
  targetScale: MediaScale
): WorthItResult {
  const hargaAcuan = (media.hargaMin + media.hargaMax) / 2;
  const jangkauan = Math.max(1, media.estimasiJangkauan);
  const biayaPer1k = Math.round(hargaAcuan / (jangkauan / 1000));

  // 1. Cost efficiency
  let costRaw = 20;
  if (biayaPer1k <= 10000) costRaw = 100;
  else if (biayaPer1k <= 20000) costRaw = 80;
  else if (biayaPer1k <= 40000) costRaw = 60;
  else if (biayaPer1k <= 80000) costRaw = 40;
  else costRaw = 20;

  // 2. Engagement
  const hasEngagement = media.engagementRate !== null && media.engagementRate !== undefined;
  let engagementRaw = 0;
  if (hasEngagement) {
    const er = media.engagementRate as number;
    if (er >= 5) engagementRaw = 100;
    else if (er >= 3) engagementRaw = 80;
    else if (er >= 2) engagementRaw = 60;
    else if (er >= 1) engagementRaw = 40;
    else engagementRaw = 20;
  }

  // 3. Popularity
  let popularityRaw = 40;
  if (media.popularitas === 'Tinggi') popularityRaw = 100;
  else if (media.popularitas === 'Menengah') popularityRaw = 70;
  else popularityRaw = 40;

  // 4. Scale match
  const scaleOrder: Record<MediaScale, number> = {
    Lokal: 0,
    Regional: 1,
    Nasional: 2,
  };
  const diff = Math.abs(scaleOrder[media.skala] - scaleOrder[targetScale]);
  const scaleRaw = diff === 0 ? 100 : diff === 1 ? 60 : 30;

  // Weights calculation (redistribute 25% evenly across the 3 remaining components if engagement is null)
  const wCost = hasEngagement ? 35 : 35 + 25 / 3;
  const wEng = hasEngagement ? 25 : 0;
  const wPop = hasEngagement ? 25 : 25 + 25 / 3;
  const wScale = hasEngagement ? 15 : 15 + 25 / 3;

  const components: WorthItComponentScore[] = [
    {
      id: 'cost',
      label: 'Efisiensi Biaya',
      weight: Number(wCost.toFixed(1)),
      rawScore: costRaw,
      weightedContribution: (costRaw * wCost) / 100,
      detail: `${formatRupiah(biayaPer1k)} per 1.000 jangkauan`,
    },
    {
      id: 'engagement',
      label: 'Engagement Rate',
      weight: wEng,
      rawScore: engagementRaw,
      weightedContribution: (engagementRaw * wEng) / 100,
      detail: hasEngagement ? `${media.engagementRate}%` : 'Data belum tersedia (bobot dibagi rata)',
      skipped: !hasEngagement,
    },
    {
      id: 'popularity',
      label: 'Popularitas Media',
      weight: Number(wPop.toFixed(1)),
      rawScore: popularityRaw,
      weightedContribution: (popularityRaw * wPop) / 100,
      detail: `Tingkat ${media.popularitas}`,
    },
    {
      id: 'scale',
      label: 'Kesesuaian Skala',
      weight: Number(wScale.toFixed(1)),
      rawScore: scaleRaw,
      weightedContribution: (scaleRaw * wScale) / 100,
      detail: `Media ${media.skala} · Target ${targetScale}`,
    },
  ];

  const totalScore = Math.round(
    components.reduce((acc, item) => acc + item.weightedContribution, 0)
  );

  let label: WorthItResult['label'] = 'Kurang worth it';
  let tone: WorthItResult['tone'] = 'red';
  if (totalScore >= 75) {
    label = 'Sangat worth it';
    tone = 'green';
  } else if (totalScore >= 55) {
    label = 'Worth it';
    tone = 'blue';
  } else if (totalScore >= 40) {
    label = 'Cukup';
    tone = 'amber';
  }

  return {
    totalScore,
    label,
    tone,
    components,
    hargaAcuan,
    biayaPer1k,
  };
}
