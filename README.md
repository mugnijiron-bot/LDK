# 🕌 LDK Al Umm — Sistem Informasi Manajemen Organisasi

**Disusun oleh:** Mugni Jinjiron (2430511073)  
**Mata Kuliah:** Analisis Desain Perangkat Lunak  
**Dosen:** Winda Apriandari, S.T., M.Kom  
**Program Studi:** Teknik Informatika — Fakultas Sains dan Teknologi  
**Universitas Muhammadiyah Sukabumi — 2026**

---

## 🚀 Cara Menjalankan

**Cukup buka file `index.html` di browser** (Chrome, Firefox, Edge, Safari).  
Tidak perlu server, instalasi, atau database eksternal.

> Data disimpan di `localStorage` browser secara otomatis.

---

## 🔑 Akun Default

| Role | Email | Password | Keterangan |
|------|-------|----------|------------|
| **Admin** | admin@ldkalumm.com | password | Akses penuh semua fitur |
| Ketua DKM | taufiq@ldkalumm.com | password | Kelola Bidang DKM |
| Ketua Kewirausahaan | anisa@ldkalumm.com | password | Kelola Bidang Wirausaha |
| Ketua Media | gilang@ldkalumm.com | password | Kelola Bidang Media |
| Ketua Syiar | jeantly@ldkalumm.com | password | Kelola Divisi Syiar |
| Ketua Kemuslimahan | susi@ldkalumm.com | password | Kelola Bidang Kemuslimahan |
| Ketua Humas | mujib@ldkalumm.com | password | Kelola Bidang Humas |
| Pengurus | melati@ldkalumm.com | password | Pengurus DKM |
| Anggota | mugni@ldkalumm.com | password | Anggota biasa |
| Umum | umum@example.com | password | Akun umum (langsung aktif) |
| Pending | baru@example.com | password | Menunggu verifikasi |

---

## ✅ Fitur Sesuai Use Case Diagram

### 👤 Use Case: Kelola Pengguna (Admin)
- Lihat semua pengguna dengan filter tab: Semua / Pending / Aktif
- Verifikasi/Tolak pendaftaran anggota baru ✅/✕
- Ubah role pengguna (umum → anggota → pengurus → ketua → admin)
- Hapus pengguna

### 🔐 Use Case: Login & Registrasi
- **Activity Login:** buka aplikasi → input email/password → validasi → dashboard sesuai role
- **Activity Registrasi:** isi form → validasi → simpan pending → admin verifikasi
- Role **Umum** langsung aktif tanpa perlu verifikasi (sesuai activity diagram)
- Pesan status jelas: pending / ditolak / berhasil

### ✅ Use Case: Verifikasi Pendaftaran (Admin)
- Panel khusus akun **pending** dengan tombol Setujui ✅ / Tolak ✕
- Notifikasi badge di sidebar menu User

### 🏛️ Use Case: Kelola Divisi & Pengurus
- CRUD 6 divisi dengan data real
- Tambah/hapus susunan pengurus harian
- Halaman profil divisi: deskripsi, tugas, pengurus, program

### 📋 Use Case: Kelola Program Kerja (Pengurus)
- **Activity Program:** buat → simpan perencanaan → update status berjalan → tambah ke kalender otomatis → upload dokumentasi → input realisasi anggaran → input indikator → generate laporan PDF
- CRUD program kerja dengan 20 data awal
- Filter by divisi, status (perencanaan/berjalan/selesai)
- Update status program langsung dari halaman detail

### 📁 Use Case: Upload Dokumentasi
- Input laporan kegiatan per program kerja
- Riwayat semua dokumentasi di halaman Dokumentasi

### 💰 Use Case: Input Realisasi Anggaran
- Input pengeluaran per program (jumlah + keterangan)
- Grafik progress bar serapan anggaran (realisasi/target × 100%)
- Rekapitulasi per divisi dan total keseluruhan

### 📢 Use Case: Kelola Pengumuman
- Buat pengumuman dengan opsi "Penting"
- Notifikasi di topbar dengan badge
- Hanya Admin, Ketua, dan Pengurus yang bisa posting

### 📅 Use Case: Kelola Kalender Kegiatan
- Kalender visual bulanan interaktif
- Navigasi bulan prev/next
- Daftar semua kegiatan + CRUD
- Program baru otomatis masuk kalender

### 📊 Use Case: Input Indikator Keberhasilan
- Input target vs realisasi (kualitatif & kuantitatif)
- Tracking per periode/bulan

### 📄 Use Case: Export Laporan
- Export detail program kerja ke PDF (cetak browser)
- Mencakup: info program, laporan kegiatan, realisasi anggaran

### 👁️ Use Case: Lihat Profil Divisi & Program (Anggota/Umum)
- Semua user bisa melihat divisi dan program kerja
- Halaman detail divisi dan program publik

---

## 🗂️ Struktur File

```
ldk-alumm-v2/
├── index.html        ← Entry point (buka ini)
├── css/
│   └── style.css     ← Design system lengkap
├── js/
│   ├── db.js         ← Database localStorage + seeder + Auth
│   └── app.js        ← Router, UI, semua halaman
└── README.md
```

## 🗄️ Skema Database (localStorage)

| Tabel | Field Utama |
|-------|-------------|
| `users` | id, name, email, password, role, divisi_id, no_hp, status_verifikasi |
| `divisions` | id, name, icon, description, tugas_wewenang |
| `division_boards` | id, division_id, position, name |
| `work_programs` | id, division_id, name, description, dasar, tujuan, sasaran, waktu, tempat, anggaran_optimis, anggaran_realistis, penanggung_jawab, indikator_kualitatif, indikator_kuantitatif, status |
| `events` | id, work_program_id, title, start_date, end_date, location |
| `announcements` | id, title, content, user_id, user_name, penting |
| `budget_reports` | id, work_program_id, realisasi_anggaran, keterangan |
| `achievement_indicators` | id, work_program_id, target/realisasi kuantitatif/kualitatif, bulan_tahun |
| `program_activities` | id, work_program_id, tgl_pelaksanaan, laporan, foto |

## 🔄 Reset Data

Login sebagai Admin → Profil → **Reset Data ke Default**

---

*LDK Al Umm — بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيْمِ*
