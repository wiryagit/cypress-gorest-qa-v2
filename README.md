# Cypress OrangeHRM QA v2 — BDD (Cucumber) + POM

Project automation testing untuk **[OrangeHRM Demo](https://opensource-demo.orangehrmlive.com/)**
menggunakan **Cypress**, dengan pendekatan:

- **BDD (Behavior Driven Development)** — skenario ditulis dalam format Gherkin
  (`.feature`) menggunakan [`@badeball/cypress-cucumber-preprocessor`](https://github.com/badeball/cypress-cucumber-preprocessor).
- **POM (Page Object Model)** — semua selector & aksi UI dienkapsulasi di dalam
  class Page Object (`cypress/pages/*.js`), sehingga step definitions hanya
  berisi orkestrasi alur, bukan detail selector.

> Ini adalah project **v2**, kelanjutan dari sesi minggu lalu (cypress-gorest-qa). Project lama
> (Mocha `describe/it` biasa, tanpa BDD/Cucumber, tanpa mochawesome) tetap ada
> di repo terpisah dan **tidak ditimpa** — lihat bagian [Perbedaan dari versi
> sebelumnya](#perbedaan-dari-versi-sebelumnya) & [Setup Git & GitHub](#setup-git--github-repository-baru).

---

## Daftar Isi

- [Scope Testing](#scope-testing)
- [Struktur Project](#struktur-project)
- [Prasyarat](#prasyarat)
- [Instalasi](#instalasi)
- [Konfigurasi Data Sensitif (Fixture)](#konfigurasi-data-sensitif-fixture)
- [Menjalankan Test](#menjalankan-test)
- [Melihat Laporan (Mochawesome Report)](#melihat-laporan-mochawesome-report)
- [Screenshot](#screenshot)
- [Penjelasan Pendekatan BDD + POM](#penjelasan-pendekatan-bdd--pom)
- [Negative Case](#negative-case)
- [Setup Git & GitHub (Repository Baru)](#setup-git--github-repository-baru)
- [Perbedaan dari versi sebelumnya](#perbedaan-dari-versi-sebelumnya)
- [Catatan Penting](#catatan-penting)

---

## Scope Testing

| # | Test Case | Tipe |
|---|---|---|
| 1 | Login dengan kredensial valid → redirect ke Dashboard | Positive |
| 2 | Validasi halaman Dashboard (widget & breadcrumb tampil) | Positive |
| 3 | Navigasi ke menu Admin → halaman System Users tampil | Positive |
| 4 | Tambah User Admin baru (role **ESS** & **Admin**), termasuk validasi field *required* | Positive |
| 5 | Validasi user baru muncul di tabel System Users (search) | Positive |
| 6 | Login dengan password salah → pesan *Invalid credentials* muncul | **Negative** |

Semua skenario di atas ditulis dalam satu file:
`cypress/e2e/features/login-and-admin-user-management.feature`.

---

## Struktur Project

```
cypress-orangehrm-qa-v2/
├── cypress/
│   ├── e2e/
│   │   └── features/
│   │       └── login-and-admin-user-management.feature   # Skenario Gherkin (BDD)
│   ├── fixtures/
│   │   ├── users.json                 # (gitignored) kredensial login — data sensitif
│   │   ├── users.json.example         # template, aman untuk di-commit
│   │   ├── newAdminUsers.json         # (gitignored) data user baru — ada password
│   │   └── newAdminUsers.json.example # template, aman untuk di-commit
│   ├── pages/                         # Page Object Model (POM)
│   │   ├── LoginPage.js
│   │   ├── DashboardPage.js
│   │   ├── AdminPage.js
│   │   └── AddUserPage.js
│   ├── support/
│   │   ├── step_definitions/
│   │   │   └── login-and-admin-user-management.steps.js  # Implementasi Given/When/Then
│   │   ├── commands.js
│   │   └── e2e.js
│   ├── screenshots/                   # otomatis dibuat saat run, di-gitignore
│   └── reports/                       # laporan mochawesome, di-gitignore
├── cypress.config.js
├── package.json
├── .gitignore
└── README.md
```

---

## Prasyarat

- Node.js **v18 atau lebih baru** (disarankan LTS terbaru)
- npm (satu paket dengan Node.js)
- Google Chrome / Microsoft Edge (atau browser lain yang didukung Cypress) terpasang di komputer

## Instalasi

```bash
git clone https://github.com/<username-anda>/cypress-orangehrm-qa-v2.git
cd cypress-orangehrm-qa-v2
npm install
```

`npm install` akan otomatis mengunduh binary Cypress (butuh koneksi internet
tanpa proxy/firewall yang memblokir `download.cypress.io`).

## Konfigurasi Data Sensitif (Fixture)

Sesuai catatan tugas — **data sensitif (username/password) disimpan di
fixture**, bukan di-hardcode di test/feature file. Karena fixture ini berisi
kredensial, file aslinya **di-gitignore**; yang di-commit ke repo hanyalah
versi `.example`.

Setelah clone, salin dan sesuaikan (nilai default sudah sesuai kredensial demo
OrangeHRM, bisa langsung dipakai):

```bash
cp cypress/fixtures/users.json.example cypress/fixtures/users.json
cp cypress/fixtures/newAdminUsers.json.example cypress/fixtures/newAdminUsers.json
```

`cypress/fixtures/users.json`:
```json
{
  "validAdmin": { "username": "Admin", "password": "admin123" },
  "invalidUser": { "username": "Admin", "password": "wrongPassword123" }
}
```

`cypress/fixtures/newAdminUsers.json`:
```json
{
  "essUser":   { "usernamePrefix": "cypressuser1", "role": "ESS",   "status": "Enabled", "employeeName": "Amelia", "password": "QaTest#2026" },
  "adminUser": { "usernamePrefix": "cypressuser2", "role": "Admin", "status": "Enabled", "employeeName": "Amelia", "password": "QaTest#2026" }
}
```

> Catatan: di dalam file `.feature`, Anda **tidak akan menemukan** username/
> password asli — yang muncul hanyalah *key* seperti `"validAdmin"` atau
> `"essUser"`. Step definition-lah yang menerjemahkan key tersebut menjadi
> data asli dari fixture. Ini memastikan file `.feature` (yang biasanya
> dibaca/di-review banyak orang, termasuk non-teknis) tetap bebas dari data
> sensitif, sekaligus tetap mudah dibaca secara BDD.

`employeeName: "Amelia"` mengacu ke data karyawan yang tersedia di database
demo OrangeHRM. Jika data ini berubah di masa depan, sesuaikan nilainya di
fixture — tidak perlu mengubah kode test.

## Menjalankan Test

**Mode headless (terminal, direkomendasikan untuk CI):**
```bash
npm run cy:run
```

**Mode headless dengan browser Chrome secara eksplisit:**
```bash
npm run cy:run:chrome
```

**Mode headed (browser terlihat, tanpa GUI Test Runner):**
```bash
npm run cy:run:headed
```

**Mode interaktif (Cypress Test Runner / GUI):**
```bash
npm run cy:open
```
Lalu pilih **E2E Testing** → pilih browser → klik file
`login-and-admin-user-management.feature`.

Setiap kali `npm run cy:run` dijalankan, folder `cypress/reports`,
`cypress/screenshots`, dan `cypress/videos` dari run sebelumnya akan
dibersihkan otomatis (lihat script `pretest` / `report:clean` di
`package.json`) agar laporan selalu berisi hasil run yang terbaru saja.

## Melihat Laporan (Mochawesome Report)

Project ini menggunakan **`cypress-mochawesome-reporter`**. Setelah
`npm run cy:run` selesai, laporan HTML otomatis ter-generate di:

```
cypress/reports/mochawesome/index.html
```

Buka file tersebut langsung di browser untuk melihat ringkasan pass/fail,
durasi tiap scenario, serta **screenshot yang otomatis ter-embed** pada test
yang gagal (fitur `embeddedScreenshots: true` di `cypress.config.js`).

## Screenshot

- Screenshot **manual** diambil di titik-titik penting alur (setelah login,
  validasi dashboard, buka menu Admin, form kosong, form tervalidasi, form
  terisi, setelah save, dan user ditemukan di tabel) — lihat pemanggilan
  `cy.screenshot(...)` di
  `cypress/support/step_definitions/login-and-admin-user-management.steps.js`.
- Screenshot **otomatis saat gagal** diambil melalui dua mekanisme:
  1. `screenshotOnRunFailure: true` (bawaan Cypress) di `cypress.config.js`.
  2. Hook tambahan `afterEach` di `cypress/support/e2e.js` yang mengambil
     screenshot dengan nama `FAILED -- <spec> -- <nama test>.png` agar mudah
     ditemukan dan otomatis ter-embed di laporan mochawesome.
- Lokasi: `cypress/screenshots/` (di-gitignore — hasil run bersifat lokal;
  laporan lengkap sebaiknya dipublikasikan lewat GitHub Pages/CI artifact,
  lihat catatan di bawah).

## Penjelasan Pendekatan BDD + POM

**BDD (Gherkin/Cucumber)**
- File `.feature` ditulis dalam bahasa Inggris naratif (`Given/When/Then`)
  agar mudah dibaca oleh non-teknis (PM, BA, stakeholder), sesuai prinsip BDD.
- Setiap baris Gherkin dipetakan ke fungsi step definition di
  `cypress/support/step_definitions/`.
- Digunakan `Scenario Outline` + `Examples` untuk menjalankan skenario yang
  sama dengan data berbeda (mis. 2 role user: `ESS` dan `Admin`).

**POM (Page Object Model)**
- Setiap halaman OrangeHRM punya class Page Object sendiri di
  `cypress/pages/`: `LoginPage`, `DashboardPage`, `AdminPage`, `AddUserPage`.
- Setiap class memisahkan **elements** (selector), **actions** (interaksi),
  dan **assertions** (validasi) miliknya sendiri.
- Step definitions **tidak pernah** memanggil `cy.get(...)` langsung dengan
  selector CSS — semua interaksi lewat method Page Object. Ini membuat
  maintenance lebih mudah: jika selector OrangeHRM berubah, cukup ubah di satu
  file Page Object terkait.

## Negative Case

Scenario **"User fails to log in with invalid credentials"** menguji login
menggunakan password yang salah (`invalidUser` di fixture), lalu memvalidasi
munculnya pesan error *"Invalid credentials"* dan memastikan user tetap
berada di halaman login (tidak ter-redirect ke dashboard).

## Setup Git & GitHub (Repository Baru)

Karena repo Git di project sebelumnya masih terhubung ke remote lama, project
**v2** ini perlu di-push ke **repository GitHub baru** agar tidak menimpa
hasil sesi minggu lalu.

1. Pastikan Anda berada di **folder project v2** (bukan folder sesi
   sebelumnya), dan folder ini **belum** memiliki riwayat git dari project
   lama (folder baru = aman; kalau Anda menyalin dari folder lama, hapus dulu
   folder `.git` bawaannya: `rm -rf .git` di macOS/Linux atau hapus manual di
   Windows Explorer/VS Code).
2. Buat repository baru di GitHub, kosong tanpa README/gitignore, misalnya
   bernama **`cypress-orangehrm-qa-v2`**.
3. Jalankan di terminal VS Code, di dalam folder project ini:

```bash
git init
git add .
git commit -m "Initial commit: Cypress OrangeHRM QA v2 - BDD (Cucumber) + POM + Mochawesome"
git branch -M main
git remote add origin https://github.com/<username-anda>/cypress-orangehrm-qa-v2.git
git push -u origin main
```

Atau dengan GitHub CLI (jika sudah `gh auth login`):

```bash
gh repo create cypress-orangehrm-qa-v2 --public --source=. --remote=origin --push
```

**Mempublikasikan hasil test (opsional, sesuai permintaan tugas):**
Karena `cypress/reports/` dan `cypress/screenshots/` di-gitignore (supaya
repo tidak membengkak dengan file biner), gunakan salah satu cara berikut
untuk membagikan hasil run secara publik:

- **GitHub Actions + GitHub Pages**: jalankan `npm run cy:run` di GitHub
  Actions, lalu publish folder `cypress/reports/mochawesome` sebagai GitHub
  Pages / build artifact pada tiap push.
- **Artifact upload manual**: upload folder `cypress/reports/mochawesome`
  (hasil run lokal) sebagai *release asset* atau lampiran di README/Issue
  pada repo `cypress-orangehrm-qa-v2` GitHub Anda.

## Perbedaan dari versi sebelumnya

| Aspek | Sesi Sebelumnya | v2 (project ini) |
|---|---|---|
| Gaya penulisan test | Mocha `describe/it` biasa | **BDD Gherkin** (`.feature` + step definitions) |
| Struktur kode | Custom commands di `commands.js` | **Page Object Model** (`cypress/pages/*.js`) |
| Reporting | Default Cypress (Mochawesome belum ada) | **`cypress-mochawesome-reporter`** dengan HTML report + embedded screenshot |
| Data sensitif | Sudah pakai fixture (`newAdminUser.json`) & `cypress.env.json` | Tetap pakai fixture, ditambah pemisahan **kredensial login** (`users.json`) dari **data user baru** (`newAdminUsers.json`), keduanya di-gitignore dengan file `.example` sebagai template |
| Negative case | Belum ada | **Ada** — login dengan password salah |
| Repository GitHub | `cypress-orangehrm-admin-user-e2e` (sesi lama, tidak diubah) | **`cypress-orangehrm-qa-v2`** (baru, terpisah) |

## Catatan Penting

- Selector mengikuti struktur halaman OrangeHRM demo per Juli 2026. Karena ini
  situs demo publik, struktur elemen dapat berubah sewaktu-waktu — jika ada
  test gagal karena elemen tidak ditemukan, cek kembali selector terkait di
  `cypress/pages/*.js`.
- Username user baru dibuat unik otomatis (`<prefix>_<timestamp>`) di setiap
  run agar test dapat dijalankan berulang kali tanpa bentrok "Username already
  exists".
- `cy.session()` digunakan agar proses login tidak perlu diulang lewat UI di
  setiap scenario yang membutuhkan sesi Admin, sehingga eksekusi test lebih
  cepat dan stabil.
