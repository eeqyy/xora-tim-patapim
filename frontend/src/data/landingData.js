// ============================================================
// XOLEARN — Interactive Landing Data & Live Diagnostic Simulations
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

export const HERO_PERSONAS = [
  {
    id: 0,
    label: "Siswa A · Gap Async P1",
    summary: "Fondasi HTML kokoh (92%), namun terdeteksi 1 akar celah kritis pada Execution Scope yang menahan Async JS.",
    clusters: [
      { id: 0, code: "KLUSTER 01", label: "HTML & SEMANTIK", metric: "14 KONSEP · 92% KOKOH", tooltip: "HTML · 92% KOKOH · 0 GAP" },
      { id: 1, code: "KLUSTER 02", label: "CSS & LAYOUT", metric: "18 KONSEP · 74% AKTIF", tooltip: "CSS · 74% AKTIF · VERIFIKASI" },
      { id: 2, code: "KLUSTER 03", label: "JS & ASYNC FLOW", metric: "24 KONSEP · 1 AKAR GAP", tooltip: "GAP P1 · EXECUTION SCOPE (35%)" },
    ],
  },
  {
    id: 1,
    label: "Siswa B · Siap Lanjut",
    summary: "Seluruh prasyarat inti terverifikasi (>=85% mastery); siap membuka modul Arsitektur State & Optimasi.",
    clusters: [
      { id: 0, code: "KLUSTER 01", label: "HTML & SEMANTIK", metric: "14 KONSEP · 96% KOKOH", tooltip: "HTML · 96% TERVERIFIKASI" },
      { id: 1, code: "KLUSTER 02", label: "CSS & LAYOUT", metric: "18 KONSEP · 89% KOKOH", tooltip: "CSS · 89% TERVERIFIKASI" },
      { id: 2, code: "KLUSTER 03", label: "JS & ASYNC FLOW", metric: "24 KONSEP · 88% KOKOH", tooltip: "JS · 88% SIAP LANJUT" },
    ],
  },
  {
    id: 2,
    label: "Siswa C · Fokus Layout",
    summary: "Logika dasar JS stabil, tetapi CSS Grid & Box Sizing memerlukan 1 sesi remediasi terarah.",
    clusters: [
      { id: 0, code: "KLUSTER 01", label: "HTML & SEMANTIK", metric: "14 KONSEP · 84% KOKOH", tooltip: "HTML · 84% STABIL" },
      { id: 1, code: "KLUSTER 02", label: "CSS & LAYOUT", metric: "18 KONSEP · 49% PERLU LATIH", tooltip: "GAP P1 · FLEX & GRID SIZING" },
      { id: 2, code: "KLUSTER 03", label: "JS & ASYNC FLOW", metric: "24 KONSEP · 76% AKTIF", tooltip: "JS · 76% AKTIF" },
    ],
  },
];

export const HERO_CLUSTERS = HERO_PERSONAS[0].clusters;

export const RADIAL_BRANCHES = [
  {
    id: 0,
    title: "HTML SEMANTIK",
    metric: "14 konsep",
    sub: "Struktur & aksesibilitas",
    mastery: "94%",
    concepts: [
      { name: "Semantic Landmarks", pct: "96%", state: "KOKOH" },
      { name: "Form & ARIA Roles", pct: "91%", state: "KOKOH" },
      { name: "Document Outline", pct: "95%", state: "KOKOH" },
    ],
  },
  {
    id: 1,
    title: "CSS LAYOUT",
    metric: "12 konsep",
    sub: "Box model, Flex & Grid",
    mastery: "74%",
    concepts: [
      { name: "Box Model & Sizing", pct: "88%", state: "KOKOH" },
      { name: "Flexbox Alignment", pct: "72%", state: "VERIFIKASI" },
      { name: "Grid Track Auto-Fit", pct: "62%", state: "VERIFIKASI" },
    ],
  },
  {
    id: 2,
    title: "DOM & EVENTS",
    metric: "9 konsep",
    sub: "Selektor & propagasi",
    mastery: "82%",
    concepts: [
      { name: "Query & Traversal", pct: "89%", state: "KOKOH" },
      { name: "Event Bubbling", pct: "79%", state: "KOKOH" },
      { name: "Delegation Pattern", pct: "78%", state: "VERIFIKASI" },
    ],
  },
  {
    id: 3,
    title: "SCOPE & CLOSURE",
    metric: "7 konsep",
    sub: "Akar celah terdeteksi",
    mastery: "35%",
    concepts: [
      { name: "Lexical Scope", pct: "35%", state: "AKAR GAP P1" },
      { name: "Closure in Loop", pct: "38%", state: "AKAR GAP P1" },
      { name: "Temporal Dead Zone", pct: "64%", state: "VERIFIKASI" },
    ],
  },
  {
    id: 4,
    title: "ASYNC & PROMISES",
    metric: "8 konsep",
    sub: "Event loop & urutan",
    mastery: "48%",
    concepts: [
      { name: "Promise Chaining", pct: "52%", state: "TERDAMPAK" },
      { name: "Microtask Queue", pct: "44%", state: "TERDAMPAK" },
      { name: "Async/Await Error", pct: "49%", state: "TERDAMPAK" },
    ],
  },
  {
    id: 5,
    title: "ARSITEKTUR WEB",
    metric: "6 konsep",
    sub: "State & performa",
    mastery: "81%",
    concepts: [
      { name: "Immutable State", pct: "84%", state: "KOKOH" },
      { name: "HTTP Caching", pct: "78%", state: "VERIFIKASI" },
      { name: "Render Batching", pct: "81%", state: "KOKOH" },
    ],
  },
];

export const LEDGER_ROWS = [
  {
    id: "scope",
    concept: "Execution Scope & Closure",
    score: "35%",
    remediatedScore: "86%",
    evidence: "4 bukti",
    remediatedEvidence: "7 bukti",
    confidence: "91%",
    remediatedConfidence: "96%",
    status: "AKAR GAP · P1",
    remediatedStatus: "TERVERIFIKASI",
    isGap: true,
    records: [
      {
        ref: "EV-014",
        source: "Soal #14 · Analisis Kode Closure",
        tag: "POLA: LEXICAL SCOPE",
        result: "SALAH",
        remediatedResult: "BENAR (VERIF)",
      },
      {
        ref: "EV-019",
        source: "Soal #19 · Hoisting & Var/Let",
        tag: "SERVER-SCORED",
        result: "SALAH",
        remediatedResult: "BENAR (VERIF)",
      },
      {
        ref: "EV-022",
        source: "Soal #22 · Block Scope dasar",
        tag: "PRASYARAT P1",
        result: "BENAR",
        remediatedResult: "BENAR",
      },
    ],
  },
  {
    id: "async",
    concept: "Async JavaScript & Promises",
    score: "48%",
    remediatedScore: "82%",
    evidence: "5 bukti",
    remediatedEvidence: "7 bukti",
    confidence: "84%",
    remediatedConfidence: "93%",
    status: "TERDAMPAK",
    remediatedStatus: "DIKUASAI",
    isGap: true,
    records: [
      {
        ref: "EV-031",
        source: "Soal #31 · Urutan Microtask Queue",
        tag: "BUTUH: SCOPE",
        result: "SALAH",
        remediatedResult: "BENAR (VERIF)",
      },
      {
        ref: "EV-034",
        source: "Soal #34 · Promise.all Error Flow",
        tag: "SERVER-SCORED",
        result: "SALAH",
        remediatedResult: "BENAR (VERIF)",
      },
    ],
  },
  {
    id: "flexbox",
    concept: "CSS Layout & Flexbox",
    score: "68%",
    remediatedScore: "79%",
    evidence: "3 bukti",
    remediatedEvidence: "4 bukti",
    confidence: "78%",
    remediatedConfidence: "86%",
    status: "VERIFIKASI",
    remediatedStatus: "DIKUASAI",
    isGap: false,
    records: [
      {
        ref: "EV-008",
        source: "Soal #08 · Flex-Shrink & Basis",
        tag: "BUKTI TERBATAS",
        result: "SALAH",
        remediatedResult: "BENAR (VERIF)",
      },
      {
        ref: "EV-009",
        source: "Soal #09 · Axis Alignment",
        tag: "SERVER-SCORED",
        result: "BENAR",
        remediatedResult: "BENAR",
      },
    ],
  },
  {
    id: "dom",
    concept: "DOM Traversal & Events",
    score: "82%",
    remediatedScore: "85%",
    evidence: "4 bukti",
    remediatedEvidence: "4 bukti",
    confidence: "89%",
    remediatedConfidence: "90%",
    status: "DIKUASAI",
    remediatedStatus: "DIKUASAI",
    isGap: false,
    records: [
      {
        ref: "EV-011",
        source: "Soal #11 · Event Bubbling & Capture",
        tag: "TERVERIFIKASI",
        result: "BENAR",
        remediatedResult: "BENAR",
      },
    ],
  },
  {
    id: "semantic",
    concept: "HTML5 Semantics",
    score: "94%",
    remediatedScore: "94%",
    evidence: "5 bukti",
    remediatedEvidence: "5 bukti",
    confidence: "96%",
    remediatedConfidence: "96%",
    status: "DIKUASAI",
    remediatedStatus: "DIKUASAI",
    isGap: false,
    records: [
      {
        ref: "EV-002",
        source: "Soal #02 · Landmark & ARIA Structure",
        tag: "TERVERIFIKASI",
        result: "BENAR",
        remediatedResult: "BENAR",
      },
    ],
  },
];

export const PIPELINE_STEPS = [
  {
    key: "asesmen",
    step: "01",
    label: "Asesmen",
    title: "Kumpulkan jawaban terpetakan ke konsep",
    desc: "Peserta menjawab soal pilihan ganda, pasangan konsep, dan analisis potongan kode dengan kunci yang tetap aman di sisi server.",
  },
  {
    key: "bukti",
    step: "02",
    label: "Bukti",
    title: "Ubah setiap jawaban menjadi rekam bukti",
    desc: "Alih-alih berhenti di skor akhir, server mencatat bobot kesulitan, pola kesalahan, dan tingkat keyakinan pada tiap simpul konsep.",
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
    title: "Telusuri mundur ke akar konsep dasar",
    desc: "Graf ketergantungan mendeteksi apakah kegagalan di topik lanjutan sebenarnya dipicu oleh fondasi prasyarat yang belum stabil.",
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
  { id: "soal14", label: "Soal #14", group: "BUKTI", x: 74, y: 54, detail: "Closure dalam Loop · Dijawab SALAH · Bobot 1.2x" },
  { id: "soal19", label: "Soal #19", group: "BUKTI", x: 74, y: 150, detail: "Hoisting var vs let · Dijawab SALAH · Bobot 1.1x" },
  { id: "soal11", label: "Soal #11", group: "BUKTI", x: 74, y: 246, detail: "Callback Scope · Dijawab BENAR · Terverifikasi" },
  { id: "scope", label: "Execution Scope", group: "PRASYARAT", x: 248, y: 102, detail: "Mastery 35% · Keyakinan 91% · Status AKAR GAP P1" },
  { id: "promises", label: "Promises", group: "KONSEP", x: 248, y: 214, detail: "Mastery 52% · Terdampak prasyarat Execution Scope" },
  { id: "async", label: "Async JS", group: "TOPIK", x: 422, y: 214, detail: "Mastery 48% · 5 bukti terekam · Menunggu remediasi fondasi" },
  { id: "remediasi", label: "Remediasi P1", group: "AKSI", x: 422, y: 84, detail: "Paket latihan terarah 15 menit pada Lexical Scope & Closure" },
  { id: "verifikasi", label: "Verifikasi", group: "AKSI", x: 582, y: 148, detail: "Uji ulang objektif 5 butir server-scored pasca latihan" },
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
  { id: 0, cat: "FONDASI", name: "HTML5 Semantik", stat: "14 konsep", telemetry: "14 simpul aktif · Prasyarat dasar untuk DOM & Aksesibilitas" },
  { id: 1, cat: "FONDASI", name: "CSS Box & Grid", stat: "12 konsep", telemetry: "12 simpul aktif · Mencakup Box Sizing, Flexbox, dan Responsive Grid" },
  { id: 2, cat: "INTERAKTIF", name: "DOM & Events", stat: "9 konsep", telemetry: "9 simpul aktif · Event propagation, delegation, dan manipulasi tree" },
  { id: 3, cat: "LOGIKA", name: "Scope & Closure", stat: "7 konsep", telemetry: "7 simpul prasyarat kritis · Penentu kesiapan Async & State" },
  { id: 4, cat: "LANJUT", name: "Async & Promises", stat: "8 konsep", telemetry: "8 simpul lanjutan · Event loop, microtask queue, dan error recovery" },
  { id: 5, cat: "MESIN", name: "Server Scorer", stat: "Immutable", telemetry: "Penilaian 100% di sisi server · Kunci soal tidak pernah dikirim ke klien" },
  { id: 6, cat: "MESIN", name: "Gap Diagnostics", stat: "Graf Prasyarat", telemetry: "Traversing graf berarah · Membedakan bukti terbatas vs celah pasti" },
  { id: 7, cat: "TINDAK LANJUT", name: "Remediasi P1", stat: "Adaptif", telemetry: "Menyusun latihan fokus pada akar masalah + sesi verifikasi ulang" },
];
