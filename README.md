<div align="center">

# Xolearn

**Evidence-Based Learning Diagnostic & Root-Cause Prerequisite Navigator**

Platform diagnostik pembelajaran berbasis bukti yang memetakan setiap jawaban asesmen ke simpul konsep, melacak akar masalah hingga ke konsep prasyarat, dan menyusun rekomendasi remediasi terarah.

[![Live Demo](https://img.shields.io/badge/Live%20Demo-xolearn--web.vercel.app-0000FF?style=flat-square&logo=vercel&logoColor=white)](https://xolearn-web.vercel.app)
[![Backend API](https://img.shields.io/badge/API-xolearn--api.vercel.app-141413?style=flat-square&logo=express&logoColor=white)](https://xolearn-api.vercel.app/api/health)
[![React 18](https://img.shields.io/badge/React-18-141413?style=flat-square&logo=react&logoColor=61DAFB)](https://react.dev)
[![Three.js](https://img.shields.io/badge/Three.js-WebGL%203D-0000FF?style=flat-square&logo=threedotjs&logoColor=white)](https://threejs.org)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Neon-141413?style=flat-square&logo=postgresql&logoColor=white)](https://neon.tech)
[![License: MIT](https://img.shields.io/badge/License-MIT-0000FF?style=flat-square)](./LICENSE)

**[Buka Aplikasi Live &rarr;](https://xolearn-web.vercel.app)** &nbsp;&middot;&nbsp; **[Cek Status API](https://xolearn-api.vercel.app/api/health)** &nbsp;&middot;&nbsp; **[Panduan Upgrade](./UPGRADE.md)**

</div>

---

## Pratinjau

| Pengalaman Landing 3D Taktil | Ekosistem Kurikulum & Inti Graf |
| :---: | :---: |
| ![Xolearn Hero Preview](.github/assets/preview-hero.jpg) | ![Xolearn Ecosystem Preview](.github/assets/preview-ecosystem.jpg) |

---

## Tautan Produksi & Akun Demo

| Layanan | URL |
| :--- | :--- |
| **Aplikasi Web (Frontend)** | https://xolearn-web.vercel.app |
| **REST API (Backend)** | https://xolearn-api.vercel.app |
| **Health Check** | https://xolearn-api.vercel.app/api/health |

### Akun Demo (Seed)

| Peran | Email | Kata Sandi |
| :--- | :--- | :--- |
| **Learner** | `learner@xora.dev` | `password123` |
| **Admin** | `admin@xora.dev` | `password123` |

---

## Fitur Utama

- **Asesmen Terpetakan ke Konsep (Server-Scored)** — Kunci jawaban tidak pernah diekspos ke browser; setiap jawaban dinilai di sisi server dan dicatat sebagai bukti (*evidence*) atomik ber-timestamp.
- **Pelacakan Akar Masalah Prasyarat** — Mengidentifikasi apakah kendala pada topik lanjutan berakar dari fondasi prasyarat di bawahnya melalui graf konsep berarah.
- **Rekomendasi Remediasi & Verifikasi Ulang** — Menyusun langkah latihan prioritas berdasarkan tingkat keyakinan bukti, lengkap dengan sesi verifikasi untuk memastikan penguasaan benar-benar meningkat.
- **Antarmuka 3D WebGL Persisten** — Satu kanvas Three.js `InstancedMesh` (320 kubus *rounded architectural*) yang bermorfosis mulus lintas 8 babak naratif dengan dukungan `prefers-reduced-motion`, Framer Motion, dan Lenis.
- **Panel Admin & Konsol AI Terenkripsi** — Manajemen bank soal & asesmen (`/admin/assessments`), manajemen pengguna & peran (`/admin/users`), monitoring sistem & audit log (`/admin/system`), serta konfigurasi provider AI terenkripsi AES-256-GCM (`/admin/ai`).

---

## Tech Stack

| Lapisan | Teknologi |
| :--- | :--- |
| **Frontend** | React 18, Vite 5, Tailwind CSS v4, Three.js (`InstancedMesh`), Framer Motion, Lenis |
| **Backend** | Node.js, Express 4, `pg`, `bcryptjs`, `cors` |
| **Database** | PostgreSQL 16+ (Neon Postgres di produksi, ekstensi `pgcrypto`) |
| **Autentikasi** | Server-side Session Token (`sessions` table, `Authorization: Bearer <token>`) |
| **AI (Opsional)** | Multi-provider (OpenRouter / OpenAI-compatible) dikonfigurasi via `/admin/ai` atau `.env` |
| **Deployment** | Vercel (Frontend SPA + Backend Serverless API) & Docker Compose (lokal) |

---

## Struktur Repositori

```text
.
├── .env.example              # Template variabel environment backend
├── docker-compose.yml        # Orkestrasi lokal PostgreSQL + backend + frontend
├── LICENSE                   # Lisensi MIT
├── README.md                 # Dokumentasi utama proyek
├── UPGRADE.md                # Panduan migrasi setelah git pull
│
├── database/
│   ├── init/01-schema.sql    # Skema PostgreSQL kanonik
│   ├── migrations/           # Riwayat migrasi SQL (002–009)
│   └── seeds/                # Data bank soal (HTML, CSS, JS)
│
├── backend/
│   ├── index.js              # Entry point Express, mounting route & error handler
│   ├── api/index.js          # Adapter serverless Vercel
│   ├── db.js                 # Pool PostgreSQL (SSL kondisional via DATABASE_SSL)
│   ├── seed.js               # Seeder akun & kurikulum dev (npm run seed)
│   ├── middleware/           # auth.js, requireAdmin.js
│   ├── routes/               # 18 modul route (/api/*)
│   ├── services/             # 21 modul business logic & diagnostik
│   ├── config/               # aiPrompt.js, aiProvider.js, masteryThresholds.js
│   └── utils/                # grading.js, secretBox.js, session.js, password.js
│
└── frontend/
    ├── index.html
    ├── vercel.json           # Konfigurasi SPA rewrite Vercel
    ├── vite.config.js
    └── src/
        ├── App.jsx           # Routing & shell layout
        ├── index.css         # Token desain & tema terang/gelap
        ├── scene/            # ExperienceCanvas.jsx & cubeFormations.js (WebGL 3D)
        ├── data/             # landingData.js (konten interaktif 8 babak)
        ├── context/          # Auth, Router, Theme, Navbar, Transition, Toast, Dialog
        ├── services/api.js   # HTTP API client terpusat
        ├── components/       # Komponen UI editorial & navigasi
        └── pages/            # Halaman learner, diagnostik, dan panel admin
```

---

## Menjalankan Secara Lokal

### Prasyarat

- **Node.js 20+** dan npm
- **PostgreSQL 16+** (lokal / Neon / Supabase) **atau** Docker Desktop

### 1. Siapkan Environment

```bash
cp .env.example .env
```

Untuk PostgreSQL lokal (tanpa SSL), pastikan `.env` di root berisi:

```env
DATABASE_URL=postgresql://USERNAME@127.0.0.1:5432/xora
DATABASE_SSL=false
```

> Secara default `DATABASE_SSL` aktif untuk database cloud (Neon/Supabase). Set `DATABASE_SSL=false` hanya untuk PostgreSQL lokal.

### 2. Menjalankan dengan Docker

```bash
docker compose up --build
```

Setelah container siap, isi data awal:

```bash
docker compose exec backend npm run seed
```

- Frontend: `http://localhost:5173`
- Backend: `http://localhost:5001`
- PostgreSQL: `localhost:5432`

### 3. Menjalankan Tanpa Docker

```bash
# 1) Buat database & jalankan skema awal
createdb xora
psql -d xora -f database/init/01-schema.sql

# 2) Jalankan Backend (http://localhost:5001)
cd backend
npm install
npm run seed
npm run dev

# 3) Jalankan Frontend di terminal terpisah (http://localhost:5173)
cd frontend
npm install
cp .env.example .env
npm run dev
```

> Port backend menggunakan **5001** untuk menghindari bentrok dengan AirPlay Receiver (port `5000`) di macOS.

---

## Ringkasan API

| Modul | Endpoint Utama |
| :--- | :--- |
| **Health** | `GET /api/health` |
| **Auth** | `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me` |
| **Kurikulum** | `GET /api/subjects`, `/api/levels`, `/api/topics`, `/api/concepts`, `/api/learning-path` |
| **Asesmen** | `GET /api/assessments`, `GET /api/assessments/:id/questions`, `POST /api/assessments/:id/attempts`, `POST /api/assessments/attempts/:id/submit` |
| **Diagnostik** | `GET /api/mastery`, `GET /api/gaps`, `GET /api/diagnostics/:id`, `POST /api/diagnostics/:id/verify/start` |
| **Remediasi** | `GET /api/recommendations`, `GET /api/recommendations/next`, `POST /api/recommendations/:id/start\|complete\|skip`, `GET /api/practices`, `GET /api/history` |
| **Admin** *(role `ADMIN`)* | `/api/assessments/admin/*`, `/api/admin/users/*`, `/api/admin/system/*`, `/api/admin/ai/*` |
| **AI (Opsional)** | `POST /api/ai/analyze`, `GET /api/ai/health` |

---

## Autentikasi & Keamanan

- **Session Token**: Login menghasilkan bearer token yang disimpan sebagai hash di tabel `sessions` dengan masa berlaku (`expires_at`) dan pencabutan langsung di server saat logout (`REVOKED`).
- **Kredensial AI Terenkripsi**: API key yang disimpan melalui `/admin/ai` dienkripsi memakai AES-256-GCM menggunakan `AI_CREDENTIALS_SECRET` (minimal 32 karakter). Bila AI tidak dikonfigurasi, fitur inti asesmen, penilaian, mastery, dan rekomendasi tetap berfungsi normal.
- **Audit Trail**: Seluruh aksi administratif (perubahan peran/status pengguna, reset sandi, modifikasi bank soal) direkam di tabel `audit_logs`.

---

## Verifikasi Cepat

```bash
# Cek kesehatan backend
curl https://xolearn-api.vercel.app/api/health

# Build produksi frontend
cd frontend && npm run build
```

---

## Lisensi

Proyek ini dirilis di bawah lisensi [MIT](./LICENSE).
