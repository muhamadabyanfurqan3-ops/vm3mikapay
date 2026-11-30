# Integrasi MikaPay dengan API Akademika

MikaPay mengambil identitas, profil, invoice, dan status transaksi dari API VM1. Aplikasi mahasiswa tidak menggunakan transaksi atau akun dari `localStorage`.

## URL API

Base URL diatur lewat `VITE_AKADEMIKA_API_URL`. Jika tidak diisi, klien memakai `https://akademika.cloudfree.my.id`.

Untuk membuka checkout langsung dari halaman invoice Akademika, arahkan tombol **Bayar Sekarang** ke:

```text
https://mikapay.cloudfree.my.id/?page=checkout&invoice_id={ID_INVOICE}
```

ID invoice hanya dipakai untuk mengambil invoice dari VM1. URL memakai path utama agar bisa berjalan tanpa aturan rewrite tambahan di Nginx. VM1 tetap harus memeriksa kepemilikan invoice berdasarkan sesi mahasiswa.

## Endpoint yang dipanggil

| Kebutuhan MikaPay | Method dan endpoint VM1 | Pemanggilan |
| --- | --- | --- |
| Siapkan cookie CSRF | `GET /sanctum/csrf-cookie` | Sebelum permintaan tulis |
| Masuk | `POST /api/v1/auth/login` | Email/NIM dan kata sandi dikirim langsung ke VM1 |
| Periksa sesi | `GET /api/v1/auth/me` | Menolak akun tanpa role `student` |
| Keluar | `POST /api/v1/auth/logout` | Menghapus sesi Akademika |
| Lupa kata sandi | `POST /api/v1/auth/forgot-password` | Form pemulihan |
| Atur ulang kata sandi | `POST /api/v1/auth/reset-password` | Klien tersedia untuk alur tautan reset |
| Profil mahasiswa | `GET /api/v1/student/profile` | Nama, NIM, program studi, dan status |
| Daftar tagihan | `GET /api/v1/invoices` | Ringkasan dan riwayat invoice |
| Detail invoice | `GET /api/v1/invoices/{id}` | Nominal dan metadata invoice |
| Rincian invoice | `GET /api/v1/invoices/{id}/items` | Komponen tagihan |
| Buat instruksi pembayaran | `POST /api/v1/invoices/{id}/pay` | Meneruskan pilihan metode ke alur pembayaran VM1 yang sudah terhubung ke VM3 |
| Periksa transaksi | `GET /api/v1/payments/{transactionId}/status` | Tombol “Sudah membayar” membaca status dari server |

Klien berada di `src/data/akademikaApi.js`; halaman invoice dan checkout menggunakannya. Daftar kode metode pembayaran saat ini ada pada `PAYMENT_METHODS` di file tersebut:

```text
bni      -> bni_va
mandiri  -> mandiri_va
bca      -> bca_va
qris     -> qris
```

Pastikan nilai `payment_method` cocok dengan validasi `PaymentController` VM1. Jika VM1 memakai kode berbeda, ubah mapping itu saja. Request pembuatan pembayaran saat ini berbentuk:

```json
{ "payment_method": "bni_va" }
```

Klien membaca nomor VA, URL/QR pembayaran, dan ID transaksi dari beberapa nama field umum. Samakan nama field respons VM1 dengan data yang dikembalikan gateway agar instruksi tampil langsung.

## Status pembayaran dan batas endpoint

“Sudah membayar” memanggil endpoint status dan hanya menampilkan hasil yang dikembalikan Akademika. “Belum membayar” hanya mengubah pesan pada layar; tombol itu tidak mengirim perubahan ke server. Status final dan antrean verifikasi harus ditulis oleh VM1/gateway, bukan ditebak atau disimpan di browser.

Daftar endpoint yang diberikan mencakup `POST /api/v1/invoices/{id}/pay` dan `GET /api/v1/payments/{transactionId}/status`, tetapi tidak menyebut endpoint terpisah untuk mengirim klaim mahasiswa “saya sudah membayar”. Jika VM1 mengharuskan klaim eksplisit sebelum status menjadi `PENDING_VERIFICATION`, endpoint itu perlu ditambahkan/dikonfirmasi di VM1 lalu klien diarahkan ke endpoint tersebut. Klien sengaja tidak memanggil rute simulasi lama `/api/v1/payment/{id}/submit` karena rute itu berasal dari mock lokal dan bukan bagian kontrak VM1 yang diberikan.

Status `pending_verification`/`waiting_verification` ditampilkan sebagai **Pending Verifikasi**. Status `pending`/`processing` tetap dijelaskan sebagai menunggu konfirmasi sistem; MikaPay tidak menganggapnya lunas.

## Sesi Akademika lintas subdomain

Login Akademika menggunakan Laravel web session. MikaPay tidak menyimpan password dan tidak menganggap cookie session otomatis dapat dipakai dari origin MikaPay. Karena browser memanggil API VM1 langsung dengan `credentials: 'include'`, konfigurasi VM1 perlu mengizinkan:

- CORS untuk origin tepat `https://mikapay.cloudfree.my.id`, dengan credentials aktif.
- Domain cookie sesi dan `XSRF-TOKEN` yang dapat dipakai oleh kedua subdomain, HTTPS, dan pengaturan SameSite yang sesuai.
- `mikapay.cloudfree.my.id` pada daftar stateful domain Sanctum/Laravel jika middleware yang dipakai membutuhkannya.
- Header `Content-Type`, `X-XSRF-TOKEN`, serta metode `GET`, `POST`, dan preflight `OPTIONS`.
- Endpoint CSRF yang sama (`/sanctum/csrf-cookie`) dan respons API JSON untuk route auth serta pembayaran.

Jika cookie XSRF tidak dibagikan ke subdomain MikaPay atau kebijakan browser menolak cookie lintas origin, diperlukan adapter server-side; jangan memindahkan session ID atau token ke `localStorage`.

## Menjalankan frontend lokal

Set `VITE_AKADEMIKA_API_URL` ke origin VM1 yang dapat dijangkau browser. Akses lokal juga harus diizinkan pada CORS VM1; proxy Vite yang ada mengarah ke gateway lokal VM3 dan bukan proxy untuk API Akademika. Jangan memasukkan secret ke variabel `VITE_*`, karena nilainya masuk ke bundle browser.

## Status deployment

UI MikaPay hanya menampilkan halaman mahasiswa. Admin keuangan dan keputusan verifikasi tetap berada di Akademika. Gateway VM3, callback/webhook, serta konfigurasi Nginx tidak diubah oleh klien ini.
