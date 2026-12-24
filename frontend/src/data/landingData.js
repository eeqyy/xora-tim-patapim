// ============================================================
// XOLEARN — Minimalist 5-Chapter Landing Copy & Graph Data
// frontend/src/data/landingData.js
// ============================================================

export const HERO_CLUSTERS = [
  { id: 0, label: "HTML & SEMANTIK", metric: "14 KONSEP · 92% KOKOH" },
  { id: 1, label: "CSS & LAYOUT", metric: "18 KONSEP · 74% AKTIF" },
  { id: 2, label: "JS & ASYNC FLOW", metric: "24 KONSEP · 1 AKAR GAP" },
];

export const RADIAL_BRANCHES = [
  { id: 0, code: "01", title: "HTML SEMANTIK", mastery: "94%", status: "14 konsep · Kokoh" },
  { id: 1, code: "02", title: "CSS LAYOUT", mastery: "74%", status: "12 konsep · Verifikasi" },
  { id: 2, code: "03", title: "DOM & EVENTS", mastery: "82%", status: "9 konsep · Kokoh" },
  { id: 3, code: "04", title: "SCOPE & CLOSURE", mastery: "35%", status: "Akar Gap P1 · Lexical Scope" },
  { id: 4, code: "05", title: "ASYNC & PROMISES", mastery: "48%", status: "Terdampak prasyarat Scope" },
  { id: 5, code: "06", title: "ARSITEKTUR WEB", mastery: "81%", status: "6 konsep · Stabil" },
];

export const GRAPH_QUERIES = [
  {
    id: "q1",
    prompt: "Kenapa skor Async JavaScript rendah?",
    latency: "11.4 ms",
    answer:
      "Skor Async JavaScript (48%) dipicu oleh celah pada prasyarat Execution Scope (35%). Dari 4 bukti terbaru, peserta keliru memahami lexical binding di dalam callback async.",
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
      "Ditemukan 2 kesalahan berulang pada Soal #14 (closure dalam loop) dan Soal #19 (hoisting var vs let). Keyakinan bukti mencapai 91% sehingga ditetapkan Akar Gap P1.",
    citations: [
      { code: "EV-014", nodeId: "soal14" },
      { code: "EV-019", nodeId: "soal19" },
      { code: "REMEDIASI", nodeId: "remediasi" },
    ],
    activeNodes: ["soal14", "soal19", "scope", "remediasi"],
    activeEdges: ["e1", "e3", "e6"],
  },
  {
    id: "q3",
    prompt: "Konsep apa yang paling efektif dilatih duluan?",
    latency: "14.2 ms",
    answer:
      "Prioritas pertama adalah latihan terarah Execution Scope. Memperkuat fondasi ini membuka kesiapan Promises & Async JS sekaligus tanpa mengulang materi dasar HTML/CSS.",
    citations: [
      { code: "SCOPE-P1", nodeId: "scope" },
      { code: "LATIHAN", nodeId: "remediasi" },
      { code: "VERIFIKASI", nodeId: "verifikasi" },
    ],
    activeNodes: ["scope", "promises", "async", "remediasi", "verifikasi"],
    activeEdges: ["e4", "e2", "e6", "e7"],
  },
];

export const ASK_GRAPH_NODES = [
  { id: "soal14", label: "Soal #14", group: "BUKTI", x: 74, y: 54, detail: "Closure dalam Loop · Dijawab SALAH" },
  { id: "soal19", label: "Soal #19", group: "BUKTI", x: 74, y: 150, detail: "Hoisting var vs let · Dijawab SALAH" },
  { id: "soal11", label: "Soal #11", group: "BUKTI", x: 74, y: 246, detail: "Callback Scope · Dijawab BENAR" },
  { id: "scope", label: "Execution Scope", group: "PRASYARAT", x: 248, y: 102, detail: "Mastery 35% · Keyakinan 91% · Akar Gap P1" },
  { id: "promises", label: "Promises", group: "KONSEP", x: 248, y: 214, detail: "Mastery 52% · Terdampak Execution Scope" },
  { id: "async", label: "Async JS", group: "TOPIK", x: 422, y: 214, detail: "Mastery 48% · Menunggu penguatan fondasi" },
  { id: "remediasi", label: "Remediasi P1", group: "AKSI", x: 422, y: 84, detail: "Latihan fokus Lexical Scope & Closure" },
  { id: "verifikasi", label: "Verifikasi", group: "AKSI", x: 582, y: 148, detail: "Uji ulang objektif pasca latihan" },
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
    name: "Bukti Jawaban",
    desc: "Setiap jawaban dinilai di server tanpa ekspos kunci di browser dan disimpan sebagai bukti atomik.",
  },
  {
    id: 1,
    index: "02",
    name: "Graf Prasyarat",
    desc: "Topik lanjutan terhubung berarah ke konsep dasarnya agar sistem mendeteksi sumber kendala yang sebenarnya.",
  },
  {
    id: 2,
    index: "03",
    name: "Remediasi Terarah",
    desc: "Rekomendasi menargetkan akar konsep paling berdampak lalu diverifikasi ulang secara objektif.",
  },
];
