# Pita divisi di Beranda lebih padat

**Tanggal:** 2026-11-25

## Masalah
Kartu divisi di pita bergerak (di bawah "Kenali Lebih Dekat") terlihat kosong. Logo dan teksnya kecil dibanding ukuran kartu.

## Perubahan (`src/app/(site)/page.tsx`, bagian "Pita sorotan")
| | Sebelum | Sesudah |
|---|---|---|
| Logo | 56px | 80px (mobile) / 96px (desktop) |
| Kode divisi (BE, MD, …) | 12px medium | 14px semibold |
| Nama divisi | 18px light | 20px / 24px regular, satu baris di desktop |
| Lebar kartu (desktop) | 384px | 448px |

Tinggi kartu tetap sama, jadi isinya sekarang mengisi kartu. Di mobile, nama panjang boleh turun ke dua baris dan tidak menyebabkan overflow.

## Verifikasi
- Desktop 1440px: keenam nama divisi tampil dalam satu baris tanpa overflow.
- Mobile 375px: tidak ada scroll horizontal di halaman.
