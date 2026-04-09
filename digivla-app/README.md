# Digivla CRM — Setup Guide

## Stack
- **Framework**: Next.js 14 (App Router)
- **Auth**: NextAuth.js (JWT, credentials per role)
- **Database**: Google Sheets via Google Sheets API v4
- **Deploy**: Vercel
- **Styling**: Tailwind CSS

---

## 1. Clone & Install

```bash
npm install
```

---

## 2. Google Sheets Setup

### A. Buat Google Cloud Project
1. Buka https://console.cloud.google.com
2. Buat project baru
3. Enable **Google Sheets API**
4. Buat **Service Account**: IAM & Admin → Service Accounts → Create
5. Download JSON key dari service account

### B. Share Google Sheets ke Service Account
Buka setiap Google Sheets (Sales, Finance, Analis) → Share → paste email service account → Editor

### C. Struktur Sheet yang dibutuhkan
**File Sales** (SALES_SHEET_ID):
- Sheet `EXISTING CLIENTS` — kolom A:X, data mulai baris 4
- Sheet `RENEWAL TRACKING` — kolom A:H, data mulai baris 4

**File Finance** (FINANCE_SHEET_ID) — opsional, untuk simpan status tagihan

**File Analis** (ANALIS_SHEET_ID) — opsional, untuk simpan catatan analis

---

## 3. Environment Variables

Copy `.env.example` ke `.env.local`:

```bash
cp .env.example .env.local
```

Isi semua variabel:

```env
NEXTAUTH_URL=https://your-app.vercel.app
NEXTAUTH_SECRET=         # generate: openssl rand -base64 32

GOOGLE_SERVICE_ACCOUNT_EMAIL=xxx@project.iam.gserviceaccount.com
GOOGLE_PRIVATE_KEY="-----BEGIN RSA PRIVATE KEY-----\n...\n-----END RSA PRIVATE KEY-----"

SALES_SHEET_ID=          # ID dari URL sheet Sales
FINANCE_SHEET_ID=        # ID dari URL sheet Finance  
ANALIS_SHEET_ID=         # ID dari URL sheet Analis

SALES_PASSWORD_HASH=     # generate di bawah
FINANCE_PASSWORD_HASH=   # generate di bawah
ANALIS_PASSWORD_HASH=    # generate di bawah
```

### Generate Password Hash

```bash
node -e "const b=require('bcryptjs'); console.log(b.hashSync('PASSWORD_KAMU', 10))"
```

Ganti `PASSWORD_KAMU` dengan password yang diinginkan per role. Jalankan 3x untuk Sales, Finance, Analis.

---

## 4. Deploy ke Vercel

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel

# Set env vars di Vercel dashboard atau CLI:
vercel env add NEXTAUTH_SECRET
vercel env add GOOGLE_SERVICE_ACCOUNT_EMAIL
# ... dst
```

Atau push ke GitHub dan connect di vercel.com → Import Project.

**Penting**: Di Vercel dashboard → Settings → Environment Variables, pastikan semua env vars dari `.env.local` sudah ditambahkan.

---

## 5. Logic Filter

| Kondisi | Finance | Analis |
|---------|---------|--------|
| End Services masih aktif | ✓ | Tergantung layanan |
| End Services expired < 1 bulan | ✓ | Tergantung layanan |
| End Services expired > 1 bulan | ✗ | ✗ |
| Punya Formed ATAU Sosmed | — | ✓ |
| Tidak punya Formed/Sosmed | — | ✗ |

### Billing Logic per Termin
- `Perbulan` → nominal = contract/bulan
- `Per 3 bulan` → nominal = 3× contract/bulan (hanya di bulan tagih)
- `Full diawal` / `Sudah dibayar diawal` → nominal = 0
- Termin kosong → asumsi perbulan + warning ⚠️

---

## 6. Struktur File

```
src/
├── app/
│   ├── api/
│   │   ├── auth/[...nextauth]/  # NextAuth
│   │   ├── clients/             # GET/POST clients
│   │   ├── clients/renewal/     # GET renewal data
│   │   └── finance/             # GET tagihan per bulan
│   ├── dashboard/               # Dashboard per role
│   ├── login/                   # Login page
│   ├── sales/
│   │   ├── clients/             # Daftar klien (Sales)
│   │   ├── add/                 # Tambah klien baru
│   │   └── renewal/             # Renewal tracking
│   ├── finance/
│   │   ├── tagihan/             # Tagihan bulanan
│   │   └── clients/             # View klien (Finance)
│   └── analis/
│       ├── services/            # Detail layanan (cards)
│       └── clients/             # Klien aktif (Analis)
├── components/
│   ├── Sidebar.tsx              # Nav per role
│   └── StatusBadge.tsx          # Active/Expiring/Expired
└── lib/
    ├── auth.ts                  # NextAuth config
    ├── sheets.ts                # Google Sheets API + helpers
    └── seed-data.json           # Data awal 73 klien
```
