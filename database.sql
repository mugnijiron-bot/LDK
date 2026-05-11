-- ============================================================
--  LDK AL UMM — DATABASE SQL (FIXED - No FK Error)
--  Sistem Informasi Manajemen Organisasi
--  Universitas Muhammadiyah Sukabumi
--
--  Disusun oleh : Mugni Jinjiron (2430511073)
--  Mata Kuliah  : Analisis Desain Perangkat Lunak
--  Dosen        : Winda Apriandari, S.T., M.Kom
--  Tahun        : 2026
--
--  FIX: SET FOREIGN_KEY_CHECKS=0 di awal agar DROP TABLE
--       tidak error #1451 meski ada foreign key constraint
-- ============================================================

-- WAJIB: matikan FK check SEBELUM apapun
SET FOREIGN_KEY_CHECKS = 0;
SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
SET time_zone = "+07:00";
SET NAMES utf8mb4;

-- ------------------------------------------------------------
--  Buat & gunakan database
-- ------------------------------------------------------------
CREATE DATABASE IF NOT EXISTS `ldk_alumm`
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE `ldk_alumm`;

-- ------------------------------------------------------------
--  DROP tabel (dengan FK=0, urutan bebas, tidak akan error)
-- ------------------------------------------------------------
DROP TABLE IF EXISTS `achievement_indicators`;
DROP TABLE IF EXISTS `program_activities`;
DROP TABLE IF EXISTS `budget_reports`;
DROP TABLE IF EXISTS `announcements`;
DROP TABLE IF EXISTS `events_calendar`;
DROP TABLE IF EXISTS `work_programs`;
DROP TABLE IF EXISTS `division_boards`;
DROP TABLE IF EXISTS `users`;
DROP TABLE IF EXISTS `divisions`;

DROP VIEW IF EXISTS `vw_budget_summary`;
DROP VIEW IF EXISTS `vw_programs_detail`;
DROP VIEW IF EXISTS `vw_pending_users`;
DROP VIEW IF EXISTS `vw_upcoming_events`;

-- ============================================================
--  CREATE TABLE: divisions  (parent — dibuat pertama)
-- ============================================================
CREATE TABLE `divisions` (
  `id`             INT UNSIGNED  NOT NULL AUTO_INCREMENT,
  `name`           VARCHAR(100)  NOT NULL,
  `icon`           VARCHAR(10)   NOT NULL DEFAULT '🏛',
  `description`    TEXT          NOT NULL,
  `tugas_wewenang` TEXT          NOT NULL,
  `created_at`     TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at`     TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
--  CREATE TABLE: users
-- ============================================================
CREATE TABLE `users` (
  `id`                INT UNSIGNED  NOT NULL AUTO_INCREMENT,
  `name`              VARCHAR(150)  NOT NULL,
  `email`             VARCHAR(150)  NOT NULL,
  `password`          VARCHAR(255)  NOT NULL COMMENT 'Gunakan bcrypt di production',
  `role`              ENUM('admin','ketua','pengurus','anggota','umum') NOT NULL DEFAULT 'umum',
  `divisi_id`         INT UNSIGNED  NULL,
  `no_hp`             VARCHAR(20)   NULL,
  `status_verifikasi` ENUM('pending','terverifikasi','ditolak') NOT NULL DEFAULT 'pending',
  `avatar`            VARCHAR(255)  NULL,
  `created_at`        TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at`        TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_email`        (`email`),
  INDEX `idx_users_role`       (`role`),
  INDEX `idx_users_divisi`     (`divisi_id`),
  INDEX `idx_users_status`     (`status_verifikasi`),
  CONSTRAINT `fk_users_division`
    FOREIGN KEY (`divisi_id`) REFERENCES `divisions`(`id`)
    ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
--  CREATE TABLE: division_boards  (susunan pengurus harian)
-- ============================================================
CREATE TABLE `division_boards` (
  `id`          INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `division_id` INT UNSIGNED NOT NULL,
  `position`    VARCHAR(50)  NOT NULL COMMENT 'Ketua|Sekretaris|Bendahara|Anggota',
  `name`        VARCHAR(150) NOT NULL,
  `created_at`  TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  INDEX `idx_board_division` (`division_id`),
  CONSTRAINT `fk_board_division`
    FOREIGN KEY (`division_id`) REFERENCES `divisions`(`id`)
    ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
--  CREATE TABLE: work_programs  (program kerja)
-- ============================================================
CREATE TABLE `work_programs` (
  `id`                    INT UNSIGNED    NOT NULL AUTO_INCREMENT,
  `division_id`           INT UNSIGNED    NOT NULL,
  `name`                  VARCHAR(200)    NOT NULL,
  `description`           TEXT            NOT NULL,
  `dasar`                 VARCHAR(255)    NULL,
  `tujuan`                TEXT            NULL,
  `sasaran`               TEXT            NULL,
  `waktu`                 VARCHAR(200)    NULL,
  `tempat`                VARCHAR(200)    NULL,
  `anggaran_optimis`      BIGINT UNSIGNED NOT NULL DEFAULT 0,
  `anggaran_realistis`    BIGINT UNSIGNED NOT NULL DEFAULT 0,
  `penanggung_jawab`      VARCHAR(150)    NULL,
  `indikator_kualitatif`  TEXT            NULL,
  `indikator_kuantitatif` TEXT            NULL,
  `status`                ENUM('perencanaan','berjalan','selesai') NOT NULL DEFAULT 'perencanaan',
  `created_at`            TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at`            TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  INDEX `idx_prog_division` (`division_id`),
  INDEX `idx_prog_status`   (`status`),
  CONSTRAINT `fk_prog_division`
    FOREIGN KEY (`division_id`) REFERENCES `divisions`(`id`)
    ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
--  CREATE TABLE: events_calendar
-- ============================================================
CREATE TABLE `events_calendar` (
  `id`              INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `work_program_id` INT UNSIGNED NOT NULL,
  `title`           VARCHAR(200) NOT NULL,
  `start_date`      DATE         NOT NULL,
  `end_date`        DATE         NOT NULL,
  `location`        VARCHAR(200) NULL,
  `created_at`      TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at`      TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  INDEX `idx_event_program`    (`work_program_id`),
  INDEX `idx_event_start_date` (`start_date`),
  CONSTRAINT `fk_event_program`
    FOREIGN KEY (`work_program_id`) REFERENCES `work_programs`(`id`)
    ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
--  CREATE TABLE: announcements
-- ============================================================
CREATE TABLE `announcements` (
  `id`         INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `title`      VARCHAR(255) NOT NULL,
  `content`    TEXT         NOT NULL,
  `user_id`    INT UNSIGNED NOT NULL,
  `user_name`  VARCHAR(150) NOT NULL,
  `penting`    TINYINT(1)   NOT NULL DEFAULT 0,
  `created_at` TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  INDEX `idx_ann_user`    (`user_id`),
  INDEX `idx_ann_created` (`created_at`),
  CONSTRAINT `fk_ann_user`
    FOREIGN KEY (`user_id`) REFERENCES `users`(`id`)
    ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
--  CREATE TABLE: budget_reports
-- ============================================================
CREATE TABLE `budget_reports` (
  `id`                 INT UNSIGNED    NOT NULL AUTO_INCREMENT,
  `work_program_id`    INT UNSIGNED    NOT NULL,
  `realisasi_anggaran` BIGINT UNSIGNED NOT NULL DEFAULT 0,
  `keterangan`         TEXT            NULL,
  `created_at`         TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at`         TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  INDEX `idx_budget_program` (`work_program_id`),
  CONSTRAINT `fk_budget_program`
    FOREIGN KEY (`work_program_id`) REFERENCES `work_programs`(`id`)
    ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
--  CREATE TABLE: program_activities
-- ============================================================
CREATE TABLE `program_activities` (
  `id`              INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `work_program_id` INT UNSIGNED NOT NULL,
  `tgl_pelaksanaan` DATE         NOT NULL,
  `laporan`         TEXT         NOT NULL,
  `foto`            VARCHAR(255) NULL,
  `created_at`      TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at`      TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  INDEX `idx_activity_program` (`work_program_id`),
  INDEX `idx_activity_date`    (`tgl_pelaksanaan`),
  CONSTRAINT `fk_activity_program`
    FOREIGN KEY (`work_program_id`) REFERENCES `work_programs`(`id`)
    ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
--  CREATE TABLE: achievement_indicators
-- ============================================================
CREATE TABLE `achievement_indicators` (
  `id`                    INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `work_program_id`       INT UNSIGNED NOT NULL,
  `target_kuantitatif`    TEXT         NULL,
  `realisasi_kuantitatif` TEXT         NULL,
  `target_kualitatif`     TEXT         NULL,
  `realisasi_kualitatif`  TEXT         NULL,
  `bulan_tahun`           VARCHAR(50)  NOT NULL,
  `created_at`            TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at`            TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  INDEX `idx_achv_program` (`work_program_id`),
  CONSTRAINT `fk_achv_program`
    FOREIGN KEY (`work_program_id`) REFERENCES `work_programs`(`id`)
    ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
--  SEEDER: divisions
-- ============================================================
INSERT INTO `divisions` (`id`,`name`,`icon`,`description`,`tugas_wewenang`) VALUES
(1,'Bidang DKM','🕌',
 'Dewan Kemakmuran Masjid - bidang yang berfokus pada kemakmuran dan pengelolaan masjid kampus serta kegiatan keislaman.',
 'Mengelola dan memakmurkan masjid kampus, menyelenggarakan kegiatan keislaman, membina jamaah masjid, mengkoordinasikan program dakwah berbasis masjid, serta menjalin kerjasama dengan berbagai pihak untuk kemakmuran masjid.'),
(2,'Bidang Kewirausahaan','💼',
 'Bidang yang berfokus pada pengembangan jiwa wirausaha Islami di kalangan mahasiswa melalui berbagai program ekonomi kreatif.',
 'Mengembangkan program kewirausahaan berbasis syariah, memfasilitasi anggota dalam berwirausaha, mengelola unit usaha LDK, serta memberdayakan potensi ekonomi anggota.'),
(3,'Bidang Media','📸',
 'Bidang yang bertanggung jawab atas pengelolaan media dakwah digital dan konvensional LDK Al Umm.',
 'Mengelola media sosial LDK, memproduksi konten dakwah berkualitas, mendokumentasikan kegiatan, memproduksi buletin dan materi dakwah cetak.'),
(4,'Divisi Syiar','📢',
 'Divisi yang berfokus pada penyebaran dakwah Islam melalui berbagai kegiatan syiar di kampus dan sekitarnya.',
 'Menyelenggarakan kegiatan syiar Islam, mengadakan lomba Islami, menyelenggarakan tabligh akbar, melaksanakan bakti sosial, serta membina kemampuan dakwah anggota.'),
(5,'Bidang Kemuslimahan','🌸',
 'Bidang yang fokus pada pembinaan muslimah kampus melalui kajian dan program pengembangan diri Islami.',
 'Menyelenggarakan kajian kemuslimahan, membina mahasiswi muslim, mengadakan seminar dan bedah buku keislaman khusus muslimah.'),
(6,'Bidang Humas','🤝',
 'Bidang yang mengelola hubungan eksternal LDK dengan berbagai organisasi dan lembaga dakwah kampus lainnya.',
 'Menjalin dan menjaga hubungan dengan LDK lain dan organisasi keislaman, membangun jaringan dakwah kampus, mengelola komunikasi eksternal LDK.');

-- ============================================================
--  SEEDER: users
-- ============================================================
INSERT INTO `users` (`id`,`name`,`email`,`password`,`role`,`divisi_id`,`no_hp`,`status_verifikasi`) VALUES
(1, 'Administrator',            'admin@ldkalumm.com',   'password','admin',    NULL,'081234567890','terverifikasi'),
(2, 'Muhammad Taufiqul Rohman', 'taufiq@ldkalumm.com',  'password','ketua',    1,   '082111111111','terverifikasi'),
(3, 'Anisa Agustina',           'anisa@ldkalumm.com',   'password','ketua',    2,   '082222222222','terverifikasi'),
(4, 'Muhamad Gilang El-Fatta',  'gilang@ldkalumm.com',  'password','ketua',    3,   '082333333333','terverifikasi'),
(5, 'Jeantly Alham Taqwana',    'jeantly@ldkalumm.com', 'password','ketua',    4,   '082444444444','terverifikasi'),
(6, 'Susilawati',               'susi@ldkalumm.com',    'password','ketua',    5,   '082555555555','terverifikasi'),
(7, 'Abdul Mujib Muhaimin',     'mujib@ldkalumm.com',   'password','ketua',    6,   '082666666666','terverifikasi'),
(8, 'Melati',                   'melati@ldkalumm.com',  'password','pengurus', 1,   '081777777771','terverifikasi'),
(9, 'Bella Puspita',            'bella@ldkalumm.com',   'password','pengurus', 3,   '081777777772','terverifikasi'),
(10,'Mugni',                    'mugni@ldkalumm.com',   'password','anggota',  1,   '081888888881','terverifikasi'),
(11,'Calon Anggota Baru',       'baru@example.com',     'password','anggota',  2,   '089000000001','pending'),
(12,'Mahasiswa Umum',           'umum@example.com',     'password','umum',     NULL,'089000000002','terverifikasi');

-- ============================================================
--  SEEDER: division_boards
-- ============================================================
INSERT INTO `division_boards` (`division_id`,`position`,`name`) VALUES
(1,'Ketua','Muhammad Taufiqul Rohman'),(1,'Sekretaris','Melati'),
(1,'Anggota','Nasywa'),(1,'Anggota','Nashwa'),(1,'Anggota','Muhamad Fauzan'),(1,'Anggota','Mugni'),
(2,'Ketua','Anisa Agustina'),(2,'Sekretaris','Isni Syahidah'),
(2,'Anggota','Dewa'),(2,'Anggota','Elgar'),(2,'Anggota','Salsa'),(2,'Anggota','Silmi'),
(3,'Ketua','Muhamad Gilang El-Fatta'),(3,'Sekretaris','Bella Puspita'),
(3,'Anggota','Adiwijaya'),(3,'Anggota','Putri'),(3,'Anggota','Haipa'),(3,'Anggota','Lulum'),(3,'Anggota','Maryam'),
(4,'Ketua','Jeantly Alham Taqwana'),(4,'Sekretaris','Siti Sarah'),
(4,'Anggota','Liri'),(4,'Anggota','Encep'),
(5,'Ketua','Susilawati'),(5,'Sekretaris','Fadilla Irani'),
(5,'Anggota','Windasari'),(5,'Anggota','Ilest'),(5,'Anggota','Salma'),
(6,'Ketua','Abdul Mujib Muhaimin'),(6,'Sekretaris','Eliya Mutakin'),
(6,'Anggota','Astrid'),(6,'Anggota','Sabilly');

-- ============================================================
--  SEEDER: work_programs (20 program kerja)
-- ============================================================
INSERT INTO `work_programs`
  (`division_id`,`name`,`description`,`dasar`,`tujuan`,`sasaran`,`waktu`,`tempat`,
   `anggaran_optimis`,`anggaran_realistis`,`penanggung_jawab`,
   `indikator_kualitatif`,`indikator_kuantitatif`,`status`) VALUES

-- Bidang DKM
(1,'HIKMAH',
 'Program halaqah Quran, ilmu singkat, konten edukatif, MABIT, amal harian dan kolaborasi untuk memakmurkan masjid.',
 'QS. Ali Imran: 104','Meningkatkan pemahaman Islam dan kemakmuran masjid kampus',
 'Mahasiswa muslim kampus UMMI','Sepanjang tahun 2024','Masjid Kampus UMMI',
 5000000,3500000,'Muhammad Taufiqul Rohman',
 'Meningkatnya kualitas bacaan Al-Quran dan pemahaman Islam anggota',
 'Min. 30 peserta per halaqah, 12 kajian per tahun','berjalan'),

(1,'NONGKI (Kajian Bulanan)',
 'Kajian bulanan yang mempertemukan anggota dan umum dalam forum keilmuan Islami yang santai namun berkualitas.',
 'QS. Az-Zumar: 9','Menyediakan forum kajian rutin bulanan yang informatif',
 'Seluruh mahasiswa dan civitas akademika UMMI','Setiap bulan minggu ke-3','Aula/Masjid Kampus UMMI',
 1500000,1000000,'Melati',
 'Kajian berlangsung kondusif dan materi tersampaikan dengan baik',
 'Min. 50 peserta per kajian, 12 kajian per tahun','berjalan'),

(1,'MARHAMAH (Event Ramadhan)',
 'Rangkaian kegiatan Ramadhan meliputi lomba, donasi, takjil, buka bersama, sanlat, dan sahur bersama.',
 'QS. Al-Baqarah: 185','Mengoptimalkan bulan Ramadhan sebagai momentum dakwah dan pembinaan',
 'Mahasiswa UMMI dan masyarakat sekitar kampus','Bulan Ramadhan 1446 H','Masjid dan lingkungan kampus UMMI',
 15000000,10000000,'Muhammad Taufiqul Rohman',
 'Terciptanya suasana Ramadhan yang islami di lingkungan kampus',
 'Min. 200 peserta sanlat, 500 porsi takjil, 5 jenis lomba','selesai'),

(1,'LDK Berqurban',
 'Program penggalangan dana qurban dengan inovasi geser seribu rupiah untuk memudahkan partisipasi mahasiswa.',
 'QS. Al-Kautsar: 2','Memfasilitasi mahasiswa muslim untuk berqurban bersama',
 'Mahasiswa dan civitas akademika UMMI','Bulan Dzulhijjah 1445 H','Kampus UMMI',
 30000000,20000000,'Mugni',
 'Terlaksananya penyembelihan hewan qurban secara syari dan merata',
 'Min. 2 ekor sapi, 500 donatur program geser seribu','perencanaan'),

-- Bidang Kewirausahaan
(2,'Al Umm Jasket',
 'Program penjualan jaket resmi LDK Al Umm sebagai merchandise dan sarana fundraising dalam 2 sesi.',
 'QS. Al-Jumuah: 10','Meningkatkan kemandirian finansial LDK melalui penjualan produk',
 'Anggota LDK dan mahasiswa UMMI','Semester 1 dan 2 tahun 2024','Kampus UMMI dan online',
 8000000,6000000,'Anisa Agustina',
 'Produk berkualitas dan meningkatkan identitas LDK Al Umm',
 'Min. 50 unit terjual per sesi, profit min. 25%','berjalan'),

(2,'LDK Preneur',
 'Program kewirausahaan dengan sistem titip produk dan pemasaran rutin untuk mengembangkan jiwa entrepreneur anggota.',
 'Hadits: Keutamaan berdagang secara halal','Menumbuhkan jiwa wirausaha Islami pada anggota LDK',
 'Anggota LDK Al Umm','Sepanjang tahun 2024','Kampus UMMI dan media sosial',
 3000000,2000000,'Isni Syahidah',
 'Anggota memiliki pengalaman wirausaha nyata dan berkah',
 'Min. 10 produk aktif dipasarkan, omzet min. Rp 5 juta/bulan','berjalan'),

-- Bidang Media
(3,'Manajemen Media Sosial',
 'Pengelolaan akun media sosial resmi LDK Al Umm secara profesional dan konsisten untuk dakwah digital.',
 'QS. An-Nahl: 125','Memperluas jangkauan dakwah LDK melalui platform media sosial',
 'Pengguna media sosial, mahasiswa, dan masyarakat umum','Sepanjang tahun 2024','Instagram, Twitter, TikTok, YouTube',
 2000000,1500000,'Muhamad Gilang El-Fatta',
 'Konten dakwah yang relevan, berkualitas, dan menarik audiens',
 'Min. 3 konten/minggu, follower naik 20%/semester','berjalan'),

(3,'Video Dokumenter',
 'Produksi video dokumenter kegiatan LDK Al Umm untuk arsip dan konten dakwah visual berkualitas.',
 'QS. Al-Alaq: 1','Mendokumentasikan setiap kegiatan LDK secara profesional',
 'Seluruh kegiatan LDK Al Umm','Mengikuti jadwal kegiatan LDK','Kampus UMMI dan lokasi kegiatan',
 4000000,3000000,'Bella Puspita',
 'Video berkualitas sinematik, informatif, dan menginspirasi',
 'Min. 12 video dokumenter per tahun','berjalan'),

(3,'MLD - Buletin dan Konten',
 'Penerbitan buletin dakwah Media Lembaga Dakwah dan produksi konten media lembaga secara berkala.',
 'QS. Al-Qalam: 1','Menyebarkan informasi dan konten dakwah kepada civitas akademika',
 'Mahasiswa dan civitas akademika UMMI','Bulanan','Kampus UMMI',
 3000000,2500000,'Adiwijaya',
 'Buletin informatif, menarik, dan diminati pembaca',
 'Min. 10 edisi buletin per tahun, 500 eksemplar per edisi','berjalan'),

(3,'Pelatihan Editing',
 'Pelatihan desain grafis dan editing video untuk meningkatkan kapasitas SDM anggota bidang media.',
 'Urgensi peningkatan kompetensi anggota di bidang media',
 'Meningkatkan kemampuan teknis anggota dalam produksi konten dakwah',
 'Anggota Bidang Media dan seluruh anggota LDK','Semester 1 dan 2 tahun 2024','Lab Komputer UMMI',
 2500000,2000000,'Muhamad Gilang El-Fatta',
 'Anggota mampu memproduksi konten dakwah secara mandiri',
 'Min. 2 pelatihan/semester, min. 20 peserta/pelatihan','perencanaan'),

-- Divisi Syiar
(4,'Gema Syiar Islam',
 'Kompetisi islami yang mencakup berbagai cabang lomba untuk mengasah dan menampilkan bakat Islami mahasiswa.',
 'QS. Al-Maidah: 2','Mengembangkan bakat Islami mahasiswa melalui kompetisi yang sehat',
 'Mahasiswa UMMI dan umum','Semester 2 tahun 2024','Kampus UMMI',
 12000000,8000000,'Jeantly Alham Taqwana',
 'Event berlangsung meriah, bermartabat, dan meningkatkan semangat berislam',
 'Min. 100 peserta, 5 cabang lomba, 3 sponsor','perencanaan'),

(4,'Tabligh Akbar',
 'Acara tabligh akbar yang menghadirkan penceramah berkaliber nasional untuk syiar Islam di kampus UMMI.',
 'QS. Ali Imran: 104','Menyelenggarakan kajian besar yang berdampak luas bagi umat',
 'Mahasiswa, civitas akademika UMMI, dan masyarakat umum','Semester 1 tahun 2024','Masjid/Aula Besar UMMI',
 20000000,15000000,'Siti Sarah',
 'Acara berlangsung khidmat dan meninggalkan kesan mendalam bagi peserta',
 'Min. 500 peserta hadir','selesai'),

(4,'Silih Asih Silih Asuh (Bakti Sosial)',
 'Program bakti sosial untuk mendekatkan LDK dengan masyarakat sekitar kampus melalui berbagai kegiatan sosial.',
 'QS. Al-Maun: 1-7','Memberikan manfaat nyata kepada masyarakat dhuafa di sekitar kampus',
 'Masyarakat dhuafa sekitar kampus UMMI','Semester 1 dan 2 tahun 2024','Lingkungan sekitar kampus UMMI',
 7000000,5000000,'Liri',
 'Terciptanya hubungan baik dan harmonis antara LDK dan masyarakat',
 'Min. 100 penerima manfaat, 2 kali pelaksanaan per tahun','berjalan'),

(4,'GEN-Q',
 'Program pembinaan komprehensif meliputi tilawah, tahfidz, dakwah, kaligrafi, dan podcast untuk regenerasi kader.',
 'QS. Al-Alaq: 1-5','Mencetak kader LDK yang berdedikasi, berkarakter, dan berkompetensi tinggi',
 'Anggota dan kader LDK Al Umm','Sepanjang tahun 2024','Kampus UMMI',
 6000000,4500000,'Encep',
 'Kader memiliki kemampuan dakwah yang komprehensif dan teruji',
 'Min. 30 kader aktif terbina, 5 program pembinaan berjalan','berjalan'),

-- Bidang Kemuslimahan
(5,'Kajian Kemuslimahan Bulanan',
 'Kajian rutin bulanan membahas isu-isu kemuslimahan, fikih perempuan, dan pengembangan diri muslimah.',
 'QS. An-Nahl: 97','Meningkatkan pemahaman keislaman muslimah kampus UMMI',
 'Mahasiswi UMMI dan masyarakat umum','Setiap bulan minggu ke-2','Masjid/Ruangan Kampus UMMI',
 2000000,1500000,'Susilawati',
 'Muslimah semakin memahami peran, kewajiban, dan potensi dirinya',
 'Min. 40 peserta per kajian, 12 kajian per tahun','berjalan'),

(5,'Seminar Kemuslimahan',
 'Seminar berskala besar tentang topik kemuslimahan yang relevan dengan isu-isu muslimah kontemporer.',
 'Urgensi peningkatan wawasan muslimah kampus',
 'Memberikan wawasan mendalam tentang isu-isu muslimah masa kini',
 'Mahasiswi UMMI dan umum','Semester 1 tahun 2024','Aula Kampus UMMI',
 8000000,6000000,'Fadilla Irani',
 'Peserta mendapat wawasan baru yang berdampak positif pada kehidupan',
 'Min. 200 peserta seminar','selesai'),

(5,'Bedah Buku Islami',
 'Forum bedah buku bertema kemuslimahan dan pengembangan diri Islami khusus untuk muslimah kampus.',
 'QS. Al-Alaq: 1','Meningkatkan minat baca dan literasi Islami di kalangan muslimah kampus',
 'Mahasiswi UMMI','Per triwulan 4 kali setahun','Perpustakaan/Ruang Kampus UMMI',
 2500000,2000000,'Windasari',
 'Meningkatnya budaya membaca dan literasi islami di kalangan muslimah',
 'Min. 4 buku per tahun, min. 30 peserta per sesi','berjalan'),

-- Bidang Humas
(6,'Forum Diskusi Antar LDK',
 'Forum diskusi dan studi banding dengan LDK dari kampus lain untuk berbagi pengalaman dan best practice dakwah.',
 'QS. Al-Hujurat: 10','Memperluas jaringan dakwah dan bertukar pengalaman berharga dengan LDK lain',
 'LDK kampus lain di Sukabumi dan sekitarnya','Per semester 2 kali setahun','Bergantian antar kampus',
 3000000,2000000,'Abdul Mujib Muhaimin',
 'Terjalinnya hubungan baik, solid, dan kerjasama produktif antar LDK',
 'Min. 5 LDK berpartisipasi, 2 forum per tahun','berjalan'),

(6,'Silaturahmi KOALA dan Demisioner',
 'Kegiatan silaturahmi dengan alumni KOALA dan demisioner LDK untuk menjaga persaudaraan dan mendapatkan masukan.',
 'Hadits tentang keutamaan silaturahmi',
 'Menjaga hubungan baik dengan alumni dan mendapatkan bimbingan berharga',
 'Alumni dan demisioner LDK Al Umm','Per semester 2 kali setahun','Kampus UMMI atau tempat yang disepakati',
 2000000,1500000,'Eliya Mutakin',
 'Terjalinnya komunikasi yang baik, hangat, dan berkesinambungan dengan alumni',
 'Min. 30 alumni hadir, 2 kali silaturahmi per tahun','perencanaan'),

(6,'Siniar Muslim Muda Bicara',
 'Program podcast siniar bulanan menampilkan diskusi inspiratif tentang isu keislaman dan kepemudaan masa kini.',
 'Urgensi dakwah Islam di era digital dan media baru',
 'Menyebarkan konten dakwah yang relevan dan menginspirasi bagi generasi muda',
 'Mahasiswa dan pemuda Muslim','Bulanan 12 episode per tahun','Studio Rekaman/Online/Podcast Platform',
 1500000,1200000,'Sabilly',
 'Konten berkualitas tinggi, informatif, dan berdampak nyata bagi pendengar',
 'Min. 12 episode per tahun, min. 500 pendengar per episode','berjalan');

-- ============================================================
--  SEEDER: events_calendar
-- ============================================================
INSERT INTO `events_calendar` (`work_program_id`,`title`,`start_date`,`end_date`,`location`) VALUES
(2, 'NONGKI - Kajian Bulanan April',  '2024-04-20','2024-04-20','Masjid Kampus UMMI'),
(3, 'MARHAMAH - Buka Bersama',        '2024-03-25','2024-03-25','Masjid Kampus UMMI'),
(3, 'MARHAMAH - Sanlat Ramadhan',     '2024-03-28','2024-03-30','Kampus UMMI'),
(12,'Tabligh Akbar',                  '2024-05-15','2024-05-15','Aula UMMI'),
(11,'Gema Syiar Islam',               '2024-08-10','2024-08-12','Kampus UMMI'),
(15,'Kajian Kemuslimahan Mei',        '2024-05-11','2024-05-11','Masjid Kampus UMMI'),
(4, 'LDK Berqurban',                  '2024-06-17','2024-06-17','Kampus UMMI'),
(1, 'HIKMAH - MABIT',                 '2024-04-26','2024-04-27','Masjid Kampus UMMI'),
(16,'Seminar Kemuslimahan',           '2024-04-15','2024-04-15','Aula Kampus UMMI'),
(18,'Forum Diskusi Antar LDK',        '2024-05-08','2024-05-08','Kampus UMMI'),
(2, 'NONGKI - Kajian Bulanan Mei',    '2024-05-18','2024-05-18','Masjid Kampus UMMI'),
(14,'GEN-Q - Pembinaan Tilawah',      '2024-05-04','2024-05-04','Masjid Kampus UMMI'),
(13,'Bakti Sosial Silih Asih',        '2024-05-25','2024-05-25','Sekitar Kampus UMMI'),
(20,'Siniar Muslim Muda Bicara Ep.4', '2024-04-28','2024-04-28','Studio Online');

-- ============================================================
--  SEEDER: announcements
-- ============================================================
INSERT INTO `announcements` (`title`,`content`,`user_id`,`user_name`,`penting`) VALUES
('Pendaftaran Kader LDK Al Umm 2024 Dibuka!',
 'Assalamualaikum! Kami membuka pendaftaran kader baru LDK Al Umm UMMI tahun 2024. Daftarkan dirimu sekarang dan jadilah bagian dari lembaga dakwah yang dinamis! Pendaftaran dibuka hingga 30 April 2024.',
 1,'Administrator',1),
('Tabligh Akbar - Pemuda Islam di Era Digital',
 'Hadir dan saksikan Tabligh Akbar LDK Al Umm pada 15 Mei 2024 di Aula Kampus UMMI. Gratis dan terbuka untuk umum!',
 5,'Jeantly Alham Taqwana',1),
('Kajian Rutin Bulanan NONGKI - April',
 'Kajian bulanan NONGKI dilaksanakan Sabtu 20 April 2024 bada Ashar di Masjid Kampus UMMI. Tema: Produktif di Bulan Syawal.',
 2,'Muhammad Taufiqul Rohman',0),
('Open Recruitment Bidang Media LDK',
 'Bidang Media LDK Al Umm membuka kesempatan bagi yang memiliki passion di desain grafis, fotografi, atau videografi.',
 4,'Muhamad Gilang El-Fatta',0),
('Program Geser Seribu Rupiah untuk Qurban',
 'LDK Al Umm mengajak civitas akademika UMMI untuk berpartisipasi dalam program Geser Seribu Rupiah untuk qurban bersama.',
 1,'Administrator',1),
('Kajian Kemuslimahan Bulan Mei',
 'Kajian Kemuslimahan Bulanan Sabtu 11 Mei 2024 di Masjid Kampus UMMI. Tema: Muslimah Produktif dan Berdampak.',
 6,'Susilawati',0);

-- ============================================================
--  SEEDER: budget_reports
-- ============================================================
INSERT INTO `budget_reports` (`work_program_id`,`realisasi_anggaran`,`keterangan`) VALUES
(2,   950000,'Konsumsi kajian, dekorasi, dan bahan kajian'),
(3,  9500000,'Konsumsi buka bersama, sanlat, perlengkapan lomba Ramadhan'),
(7,  1200000,'Berlangganan tools desain, domain, dan hosting media sosial'),
(12,14800000,'Honor penceramah nasional, konsumsi peserta, dekorasi aula'),
(16, 5800000,'Honor narasumber seminar, konsumsi, ATK dan materi seminar'),
(1,   850000,'Konsumsi MABIT dan perlengkapan halaqah'),
(5,  4200000,'Biaya produksi jasket batch pertama 50 unit'),
(13, 3200000,'Sembako, perlengkapan bakti sosial, dan transportasi');

-- ============================================================
--  SEEDER: program_activities
-- ============================================================
INSERT INTO `program_activities` (`work_program_id`,`tgl_pelaksanaan`,`laporan`,`foto`) VALUES
(2, '2024-03-17',
 'Kajian NONGKI Maret berjalan lancar dengan 67 peserta. Materi Meningkatkan Produktivitas Muslim disampaikan dengan sangat baik. Diskusi berlangsung 45 menit setelah kajian utama.',NULL),
(3, '2024-03-25',
 'Buka bersama MARHAMAH dihadiri 150 orang. Donasi takjil terkumpul Rp 2.300.000 dari 45 donatur. Suasana kekeluargaan sangat terasa hangat.',NULL),
(3, '2024-03-28',
 'Sanlat Ramadhan diikuti 215 peserta melebihi target 200. Berlangsung 3 hari penuh dengan materi akidah, fiqih, dan tahsin. Semua peserta mendapat sertifikat.',NULL),
(12,'2024-03-10',
 'Tabligh Akbar sukses dengan 623 peserta, melampaui target 500. Materi Tantangan Pemuda Muslim di Era Digital disampaikan sangat inspiratif.',NULL),
(16,'2024-03-15',
 'Seminar Kemuslimahan dihadiri 210 peserta. Narasumber memberi wawasan komprehensif tentang peran strategis muslimah dalam pembangunan bangsa.',NULL),
(1, '2024-04-26',
 'MABIT diikuti 45 peserta selama 2 hari 1 malam. Agenda qiyamullail, tadabbur Al-Quran, muhasabah, dan kultum subuh. Seluruh peserta merasakan pengalaman spiritual yang berkesan.',NULL);

-- ============================================================
--  SEEDER: achievement_indicators
-- ============================================================
INSERT INTO `achievement_indicators`
  (`work_program_id`,`target_kuantitatif`,`realisasi_kuantitatif`,
   `target_kualitatif`,`realisasi_kualitatif`,`bulan_tahun`) VALUES
(2,'Min. 50 peserta per kajian','67 peserta hadir (134% dari target)',
 'Kajian berlangsung kondusif dan materi tersampaikan','Tercapai - peserta aktif berdiskusi dan antusias','Maret 2024'),
(3,'Min. 200 peserta sanlat, 500 porsi takjil','215 peserta sanlat, 520 porsi takjil dibagikan',
 'Suasana Ramadhan islami dan penuh berkah di kampus','Tercapai dengan sangat baik, banyak donasi dan feedback positif','Maret 2024'),
(7,'Min. 3 konten/minggu di semua platform','Rata-rata 4 konten/minggu sepanjang Q1 2024',
 'Konten dakwah relevan, berkualitas, dan menarik audiens','Engagement naik 35%, follower bertambah 500+ akun di Instagram','Q1 2024'),
(12,'Min. 500 peserta hadir Tabligh Akbar','623 peserta hadir (124.6% dari target)',
 'Acara khidmat dan meninggalkan kesan mendalam','Tercapai - peserta sangat puas, banyak testimoni positif','Maret 2024'),
(16,'Min. 200 peserta seminar kemuslimahan','210 peserta hadir (105% dari target)',
 'Peserta mendapat wawasan baru yang berdampak positif','Tercapai - peserta antusias mengikuti seluruh rangkaian acara','Maret 2024'),
(1,'Min. 30 peserta MABIT','45 peserta hadir mengikuti MABIT',
 'Peserta mengalami peningkatan keimanan dan ketakwaan','Tercapai - seluruh peserta melaporkan pengalaman spiritual berkesan','April 2024');

-- ============================================================
--  VIEWS
-- ============================================================
CREATE OR REPLACE VIEW `vw_budget_summary` AS
SELECT
  d.id AS division_id, d.name AS division_name, d.icon AS division_icon,
  COUNT(DISTINCT wp.id) AS total_programs,
  COALESCE(SUM(wp.anggaran_optimis),0)   AS total_anggaran_optimis,
  COALESCE(SUM(wp.anggaran_realistis),0) AS total_anggaran_realistis,
  COALESCE(SUM(br.total_realisasi),0)    AS total_realisasi,
  CASE WHEN COALESCE(SUM(wp.anggaran_realistis),0)=0 THEN 0
       ELSE ROUND(COALESCE(SUM(br.total_realisasi),0)/SUM(wp.anggaran_realistis)*100,2)
  END AS pct_serapan
FROM divisions d
LEFT JOIN work_programs wp ON wp.division_id=d.id
LEFT JOIN (
  SELECT work_program_id, SUM(realisasi_anggaran) AS total_realisasi
  FROM budget_reports GROUP BY work_program_id
) br ON br.work_program_id=wp.id
GROUP BY d.id,d.name,d.icon;

CREATE OR REPLACE VIEW `vw_programs_detail` AS
SELECT wp.*,
  d.name AS division_name, d.icon AS division_icon,
  COALESCE(br.total_realisasi,0) AS total_realisasi,
  CASE WHEN wp.anggaran_realistis=0 THEN 0
       ELSE ROUND(COALESCE(br.total_realisasi,0)/wp.anggaran_realistis*100,2)
  END AS pct_serapan,
  COALESCE(act.jumlah_aktivitas,0)  AS jumlah_aktivitas,
  COALESCE(achv.jumlah_indikator,0) AS jumlah_indikator
FROM work_programs wp
JOIN divisions d ON d.id=wp.division_id
LEFT JOIN (SELECT work_program_id,SUM(realisasi_anggaran) AS total_realisasi FROM budget_reports GROUP BY work_program_id) br ON br.work_program_id=wp.id
LEFT JOIN (SELECT work_program_id,COUNT(*) AS jumlah_aktivitas FROM program_activities GROUP BY work_program_id) act ON act.work_program_id=wp.id
LEFT JOIN (SELECT work_program_id,COUNT(*) AS jumlah_indikator FROM achievement_indicators GROUP BY work_program_id) achv ON achv.work_program_id=wp.id;

CREATE OR REPLACE VIEW `vw_pending_users` AS
SELECT u.id,u.name,u.email,u.role,u.no_hp,u.status_verifikasi,u.created_at,d.name AS division_name
FROM users u LEFT JOIN divisions d ON d.id=u.divisi_id
WHERE u.status_verifikasi='pending' ORDER BY u.created_at ASC;

CREATE OR REPLACE VIEW `vw_upcoming_events` AS
SELECT ec.id,ec.title,ec.start_date,ec.end_date,ec.location,
  wp.name AS program_name,wp.status AS program_status,d.name AS division_name,d.icon AS division_icon
FROM events_calendar ec
JOIN work_programs wp ON wp.id=ec.work_program_id
JOIN divisions d ON d.id=wp.division_id
WHERE ec.start_date>=CURDATE() ORDER BY ec.start_date ASC;

-- ============================================================
--  STORED PROCEDURES
-- ============================================================
DELIMITER $$
DROP PROCEDURE IF EXISTS `sp_verify_user`$$
CREATE PROCEDURE `sp_verify_user`(IN p_user_id INT UNSIGNED, IN p_approved TINYINT, OUT p_message VARCHAR(100))
BEGIN
  UPDATE users SET status_verifikasi=IF(p_approved=1,'terverifikasi','ditolak') WHERE id=p_user_id;
  SET p_message=IF(p_approved=1,'Akun berhasil diverifikasi.','Akun berhasil ditolak.');
END$$

DROP PROCEDURE IF EXISTS `sp_budget_rekap`$$
CREATE PROCEDURE `sp_budget_rekap`(IN p_year INT)
BEGIN
  SELECT d.name AS divisi, COUNT(DISTINCT wp.id) AS jumlah_program,
    SUM(wp.anggaran_realistis) AS total_anggaran,
    COALESCE(SUM(br.realisasi),0) AS total_realisasi,
    CASE WHEN SUM(wp.anggaran_realistis)=0 THEN 0
         ELSE ROUND(COALESCE(SUM(br.realisasi),0)/SUM(wp.anggaran_realistis)*100,2)
    END AS persen_serapan
  FROM divisions d
  LEFT JOIN work_programs wp ON wp.division_id=d.id AND YEAR(wp.created_at)=p_year
  LEFT JOIN (SELECT work_program_id,SUM(realisasi_anggaran) AS realisasi FROM budget_reports WHERE YEAR(created_at)=p_year GROUP BY work_program_id) br ON br.work_program_id=wp.id
  GROUP BY d.id,d.name ORDER BY total_anggaran DESC;
END$$
DELIMITER ;

-- Aktifkan kembali FK check
SET FOREIGN_KEY_CHECKS = 1;

-- ============================================================
-- SELESAI - database ldk_alumm berhasil dibuat
-- Gunakan query berikut untuk verifikasi:
--   SHOW TABLES;
--   SELECT * FROM vw_budget_summary;
--   SELECT * FROM vw_upcoming_events;
--   CALL sp_budget_rekap(2024);
-- ============================================================
