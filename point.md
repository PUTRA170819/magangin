# MagangIn — catatan diskusi & status (point.md)

## Permintaan
Website MagangIn dari Figma + PDF "AHMAD_NASRUL_JAMIL_s_team_library.pdf" (frame desktop 1440px).
Stack: HTML5, CSS3, Vanilla JS, Bootstrap 5. Ikuti desain persis. Folder: pages, css, js, components, assets, data.
Tanpa backend: data simulasi + localStorage. Responsif desktop/tablet/mobile.

## Status: SELESAI (versi 1)
Semua halaman dibuat: login, register (+popup Google), lupa sandi, beranda, tentang, lowongan, detail,
modal rekomendasi dosen, form lamaran + modal konfirmasi, status, profil (3 tab).
Sudah dites headless: alur login/Google/search/filter/pagination/rekomendasi/lamaran/status/profil/logout tanpa error JS;
tidak ada overflow horizontal di 390px & 820px (jobs 820px baru diperbaiki).

## Token desain
Poppins. Navy #10367D, Sky #74B4DA, BG #EBEBEB, hijau #6BFE00, kuning #FFC247, pink #D95DB0, merah #FE2200.
Nav 90px, footer 432px, kartu lowongan 289x338, form lamaran lebar 1008.

## Keputusan
Ikon Lucide (CDN), Bootstrap 5.3.3 (CDN), data pakai .js agar jalan di file://, header/footer dirender JS.
Akun demo ahmad@gmail.com / 12345678. Urutan status lamaran: terlama dulu (sesuai desain).
"Lihat detail status" = modal bergaya modal konfirmasi. Facebook di Register = toast saja.
Typo desain dipertahankan (lihat README.md).

## Ide lanjutan
Bandingkan overlay per halaman dengan render PDF untuk penyempurnaan pixel; cek mobile lebih detail; tambah halaman dosen jika diperlukan.
