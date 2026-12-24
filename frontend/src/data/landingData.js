// ============================================================
// XOLEARN — Landing Page Structured Data (8 Chapters)
// frontend/src/data/landingData.js
// ============================================================

export const CHAPTER_NAV = [
  { id: "hero", num: "01", label: "Ikhtisar" },
  { id: "radial", num: "02", label: "Pilar Radial" },
  { id: "ledger", num: "03", label: "Rekam Bukti" },
  { id: "pipeline", num: "04", label: "Siklus 5 Tahap" },
  { id: "ask", num: "05", label: "Tanya Graf" },
  { id: "architecture", num: "06", label: "Arsitektur" },
  { id: "connectors", num: "07", label: "Ekosistem" },
  { id: "climax", num: "08", label: "Mulai" },
];

export const HERO_CLUSTERS = [
  {
    id: 0,
    code: "KLUSTER 01",
    label: "HTML & SEMANTIK",
    metric: "14 KONSEP · 92% KOKOH",
    tooltip: "OUT · 14 KONSEP · 92% KOKOH",
  },
  {
    id: 1,
    code: "KLUSTER 02",
    label: "CSS & LAYOUT",
    metric: "18 KONSEP · 74% AKTIF",
    tooltip: "OUT · 18 KONSEP · 74% AKTIF",
  },
  {
    id: 2,
    code: "KLUSTER 03",
    label: "JS & ASYNC FLOW",
    metric: "24 KONSEP · 1 AKAR GAP",
    tooltip: "GAP P1 · EXECUTION SCOPE",
  },
];

export const RADIAL_BRANCHES = [
  { id: 0, title: "HTML SEMANTIK", metric: "14 konsep", sub: "Struktur & aksesibilitas" },
  { id: 1, title: "CSS LAYOUT", metric: "12 konsep", sub: "Box model, Flex & Grid" },
  { id: 2, title: "DOM & EVENTS", metric: "9 konsep", sub: "Selektor & propagasi" },
  { id: 3, title: "SCOPE & CLOSURE", metric: "7 konsep", sub: "Akar celah terdeteksi" },
  { id: 4, title: "ASYNC & PROMISES", metric: "8 konsep", sub: "Event loop & urutan" },
  { id: 5, title: "ARSITEKTUR WEB", metric: "6 konsep", sub: "State & performa" },
];

export const LEDGER_ROWS = [
  {
    id: "scope",
    concept: "Execution Scope & Closure",
    score: "35%",
    evidence: "4 bukti",
    confidence: "91%",
    status: "AKAR GAP",
    isGap: true,
    records: [
      { ref: "EV-014", source: "Soal #14 · Analisis Kode Closure", result: "SALAH", tag: "POLA: LEXICAL SCOPE" },
      { ref: "EV-019", source: "Soal #19 · Hoisting & Var/Let", result: "SALAH", tag: "SERVER-SCORED" },
      { ref: "EV-022", source: "Soal #22 · Block Scope dasar", result: "BENAR", tag: "PRASYARAT P1" },
    ],
  },
  {
    id: "async",
    concept: "Async JavaScript & Promises",
    score: "48%",
    evidence: "5 bukti",
    confidence: "84%",
    status: "TERDAMPAK",
    isGap: true,
    records: [
      { ref: "EV-011", source: "Soal #11 · Promise Chaining", result: "SALAH", tag: "BUTUH: SCOPE" },
      { ref: "EV-016", source: "Soal #16 · Async/Await Error", result: "SALAH", tag: "POLA: URUTAN ASYNC" },
      { ref: "EV-025", source: "Soal #25 · Fetch Response", result: "BENAR", tag: "SERVER-SCORED" },
    ],
  },
  {
    id: "css-prop",
    concept: "CSS Layout & Flexbox",
    score: "68%",
    evidence: "3 bukti",
    confidence: "78%",
    status: "VERIFIKASI",
    isGap: false,
    records: [
      { ref: "EV-007", source: "Soal #7 · Main vs Cross Axis", result: "BENAR", tag: "SERVER-SCORED" },
      { ref: "EV-009", source: "Soal #9 · Flex Shrink & Basis", result: "SALAH", tag: "PERLU LATIHAN" },
    ],
  },
  {
    id: "dom",
    concept: "DOM Traversal & Events",
    score: "82%",
    evidence: "4 bukti",
    confidence: "89%",
    status: "DIKUASAI",
    isGap: false,
    records: [
      { ref: "EV-004", source: "Soal #4 · Event Delegation", result: "BENAR", tag: "TERVERIFIKASI" },
      { ref: "EV-006", source: "Soal #6 · QuerySelectorAll", result: "BENAR", tag: "SERVER-SCORED" },
    ],
  },
  {
    id: "html",
    concept: "HTML5 Semantics",
    score: "94%",
    evidence: "5 bukti",
    confidence: "96%",
    status: "DIKUASAI",
    isGap: false,
    records: [
      { ref: "EV-001", source: "Soal #1 · Landmark Tags", result: "BENAR", tag: "TERVERIFIKASI" },
      { ref: "EV-002", source: "Soal #2 · Form Label & ARIA", result: "BENAR", tag: "SERVER-SCORED" },
    ],
  },
];

export const PIPELINE_STEPS = [
  {
    key: "asesmen",
    step: "01",
    label: "Asesmen",
    title: "Kerjakan asesmen diagnostik terstruktur",
    desc: "Peserta menjawab soal pilihan ganda, pasangan konsep, dan analisis potongan kode dengan kunci yang tetap aman di sisi server.",
  },
  {
    key: "bukti",
    step: "02",
    label: "Bukti",
    title: "Setiap jawaban menjadi bukti permanen",
    desc: "Sistem mencatat hasil tiap butir soal sebagai evidence per konsep beserta pola galat spesifiknya — bukan sekadar satu angka akhir.",
  },
  {
    key: "peta",
    step: "03",
    label: "Peta Gap",
    title: "Bedakan celah pasti dan bukti terbatas",
    desc: "Xolearn memisahkan konsep yang sudah kokoh, masih butuh verifikasi tambahan, dan yang sudah terkonfirmasi memiliki kesenjangan.",
  },
  {
    key: "prasyarat",
    step: "04",
    label: "Prasyarat",
    title: "Telusuri rantai prasyarat ke akarnya",
    desc: "Graf kurikulum menautkan kegagalan pada topik lanjutan kembali ke konsep fondasi yang sebenarnya menjadi penyebab utama.",
  },
  {
    key: "verifikasi",
    step: "05",
    label: "Verifikasi",
    title: "Latih terarah lalu ukur ulang objektif",
    desc: "Setelah latihan remediasi selesai, sesi verifikasi menguji ulang penguasaan konsep sehingga pertumbuhan tercatat nyata.",
  },
];

export const GRAPH_QUERIES = [
  {
    id: "q1",
    prompt: "Kenapa skor Async JavaScript rendah?",
    latency: "11.4 ms",
    answer:
      "Skor Async JavaScript (48%) dipicu oleh kesenjangan pada konsep prasyarat Execution Scope (35%). Dari 4 bukti terbaru, peserta keliru memahami lexical binding di dalam callback async.",
    citations: [
      { code: "EV-014", nodeId: "soal14" },
      { code: "EV-019", nodeId: "soal19" },
      { code: "PRQ-SCOPE", nodeId: "scope" },
    ],
    activeNodes: ["soal14", "async", "promises", "scope", "remediasi"],
    activeEdges: ["e1", "e2", "e4", "e6"],
  },
  {
    id: "q2",
    prompt: "Lacak bukti kesalahan pada Execution Scope",
    latency: "9.8 ms",
    answer:
      "Ditemukan 2 kesalahan berulang pada Soal #14 (closure dalam loop) dan Soal #19 (hoisting var vs let). Tingkat keyakinan bukti mencapai 91% sehingga status ditetapkan Akar Gap P1.",
    citations: [
      { code: "EV-014", nodeId: "soal14" },
      { code: "EV-019", nodeId: "soal19" },
      { code: "CONF-91%", nodeId: "remediasi" },
    ],
    activeNodes: ["soal14", "soal19", "scope", "remediasi"],
    activeEdges: ["e1", "e3", "e6"],
  },
  {
    id: "q3",
    prompt: "Konsep apa yang paling efektif dilatih duluan?",
    latency: "14.2 ms",
    answer:
      "Prioritas pertama adalah remediasi Execution Scope (estimasi 20 soal terarah). Memperkuat fondasi ini membuka kesiapan pada Promises & Async JS sekaligus tanpa mengulang materi dasar HTML/CSS.",
    citations: [
      { code: "PLAN-P1", nodeId: "remediasi" },
      { code: "SCOPE-03", nodeId: "scope" },
      { code: "VERIF-01", nodeId: "verifikasi" },
    ],
    activeNodes: ["scope", "promises", "async", "remediasi", "verifikasi"],
    activeEdges: ["e4", "e2", "e6", "e7"],
  },
];

export const ASK_GRAPH_NODES = [
  { id: "soal14", label: "Soal #14", group: "BUKTI", x: 74, y: 54 },
  { id: "soal19", label: "Soal #19", group: "BUKTI", x: 74, y: 150 },
  { id: "soal11", label: "Soal #11", group: "BUKTI", x: 74, y: 246 },
  { id: "scope", label: "Execution Scope", group: "PRASYARAT", x: 248, y: 102 },
  { id: "promises", label: "Promises", group: "KONSEP", x: 248, y: 214 },
  { id: "async", label: "Async JS", group: "TOPIK", x: 422, y: 214 },
  { id: "remediasi", label: "Remediasi P1", group: "AKSI", x: 422, y: 84 },
  { id: "verifikasi", label: "Verifikasi", group: "AKSI", x: 582, y: 148 },
];

export const ASK_GRAPH_EDGES = [
  { id: "e1", from: "soal14", to: "scope" },
  { id: "e3", from: "soal19", to: "scope" },
  { id: "e5", from: "soal11", to: "promises" },
  { id: "e4", from: "scope", to: "promises" },
  { id: "e2", from: "promises", to: "async" },
  { id: "e6", from: "scope", to: "remediasi" },
  { id: "e7", from: "remediasi", to: "verifikasi" },
  { id: "e8", from: "async", to: "verifikasi" },
];

export const ARCH_PRIMITIVES = [
  {
    id: 0,
    index: "01",
    name: "Bukti (Evidence)",
    tag: "SERVER-SCORED · IMMUTABLE",
    desc: "Setiap jawaban peserta dinilai di sisi server tanpa ekspos kunci di browser, lalu direkam sebagai bukti atomik ber-timestamp lengkap dengan pola kesalahannya.",
  },
  {
    id: 1,
    index: "02",
    name: "Relasi (Prerequisite Edge)",
    tag: "DIRECTED GRAPH · 56 KONSEP",
    desc: "Konsep tidak berdiri terpisah. Setiap topik lanjutan terhubung berarah ke prasyarat dasarnya agar sistem tahu apakah kendala berasal dari fondasi di bawahnya.",
  },
  {
    id: 2,
    index: "03",
    name: "Akar Masalah (Root Cause)",
    tag: "CONFIDENCE-WEIGHTED · P1",
    desc: "Hipotesis akar kendala diverifikasi berdasarkan kecukupan jumlah bukti (>=3 butir) sehingga rekomendasi remediasi menargetkan titik paling berdampak.",
  },
];

export const PROOF_NOTES = [
  {
    idx: "01 / 04",
    badge: "KELEBIHAN UTAMA",
    quote:
      "Menemukan akar masalah sampai ke konsep prasyarat, bukan berhenti di nilai total — sehingga waktu belajar tidak terbuang mengulang materi yang sudah dikuasai.",
    meta: "Root-Cause Prerequisite Navigator",
  },
  {
    idx: "02 / 04",
    badge: "PENILAIAN OBJEKTIF",
    quote:
      "Progres dihitung dari bukti jawaban aktual dan riwayat verifikasi ulang di sisi server, memisahkan dugaan awal dari kesenjangan yang benar-benar terkonfirmasi.",
    meta: "Evidence-Weighted Mastery Engine",
  },
  {
    idx: "03 / 04",
    badge: "RUANG PENGAJAR",
    quote:
      "Pengajar dan admin memiliki kendali penuh atas bank soal, pemetaan konsep prasyarat, analitik siswa per kelas, serta konfigurasi analisis AI.",
    meta: "Curriculum & Analytics Console",
  },
  {
    idx: "04 / 04",
    badge: "BATASAN TRANSPARAN",
    quote:
      "Kualitas diagnosis bergantung pada mutu soal di bank soal dan bersifat pendukung keputusan belajar — bukan pengganti ujian resmi sekolah atau mode luring.",
    meta: "Transparansi Batasan Sistem",
  },
];

export const CONNECTOR_TILES = [
  { id: 0, cat: "FONDASI", name: "HTML5 Semantik", stat: "14 konsep" },
  { id: 1, cat: "FONDASI", name: "CSS Box & Grid", stat: "12 konsep" },
  { id: 2, cat: "INTERAKTIF", name: "DOM & Events", stat: "9 konsep" },
  { id: 3, cat: "LOGIKA", name: "Scope & Closure", stat: "7 konsep" },
  { id: 4, cat: "LANJUT", name: "Async & Promises", stat: "8 konsep" },
  { id: 5, cat: "MESIN", name: "Server Scorer", stat: "Immutable" },
  { id: 6, cat: "MESIN", name: "Gap Diagnostics", stat: "Graf Prasyarat" },
  { id: 7, cat: "TINDAK LANJUT", name: "Remediasi P1", stat: "Adaptif" },
];
