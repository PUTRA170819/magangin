# MagangIn

Website platform magang (HTML5, CSS3, Vanilla JS, Bootstrap 5.3.3, ikon Lucide, font Poppins).
Buka `index.html` (otomatis ke `pages/home.html`). Perlu internet untuk CDN Bootstrap/Lucide/Google Fonts.

## Akun demo
Email `ahmad@gmail.com` · Kata sandi `12345678` (punya 3 lamaran contoh: Diproses, Diterima, Ditolak).
Bisa juga daftar akun baru, atau lewat tombol Google di halaman Daftar (simulasi).

## Struktur
- `pages/`  login, register, forgot-password, home, about, jobs, job-detail, apply, status, profile
- `css/`    base, components, auth, home, about, jobs, detail, apply, status, profile
- `js/`     storage (localStorage + auth), components, recommend, google-auth, + 1 file per halaman
- `data/`   jobs.js (12 lowongan), lecturers.js (daftar dosen)
- `assets/` img (logo, avatar, ikon dari PDF Figma)

## Fitur
Login/register/lupa sandi/Google · pencarian & filter lowongan (fleksibilitas, tipe, urut deadline, jurusan) + pagination ·
detail lowongan · minta rekomendasi dosen · form lamaran (upload CV/portofolio drag&drop, jadwal upload/Google Calendar/manual,
surat rekomendasi, konfirmasi) · status lamaran dengan tab & ringkasan · profil (data diri, ganti password, 2FA, riwayat, keluar).
Semua data tersimpan di localStorage (prefix `magangin:`). Hapus lewat DevTools > Application untuk reset.

## Catatan
- Teks typo dari desain dipertahankan: "Menampilakan", "keamanaan & Password", "Tidak punyai akun?", "Desaigner", "sinkroninasi".
  Edit di file terkait kalau mau dibetulkan.
- Lowongan 1-3 sesuai desain; lowongan 4-12 adalah data simulasi tambahan.
