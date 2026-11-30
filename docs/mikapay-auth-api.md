# Kontrak autentikasi MikaPay

MikaPay memanggil API backend pada origin yang sama. Backend harus memvalidasi kredensial terhadap layanan akun yang juga dipakai Akademika. MikaPay tidak boleh membaca database password secara langsung atau membuat salinan password.

## `GET /api/auth/session`

Mengembalikan sesi yang masih berlaku:

```json
{
  "student": {
    "studentId": "2024099001",
    "studentName": "Nama Mahasiswa",
    "studyProgram": "Informatika (S1)",
    "billCode": "UKT-20261-001",
    "amount": 2500000,
    "description": "UKT Semester Ganjil 2026/2027"
  }
}
```

Tanpa sesi, balas `401`.

## `POST /api/auth/login`

Request:

```json
{ "username": "nim-atau-username", "password": "password" }
```

Backend memverifikasi akun lewat penyedia identitas bersama Akademika, lalu membuat sesi MikaPay dan mengembalikan objek `student` seperti di atas. Jangan mengembalikan password atau hash password. Simpan sesi pada cookie `HttpOnly`, `Secure`, dan `SameSite`; jangan menyimpan token sesi di `localStorage`.

## `POST /api/auth/logout`

Mengakhiri sesi dan menghapus cookie. Balas `204` atau respons JSON kosong.

Backend perlu membatasi percobaan login, memakai HTTPS di produksi, menghindari pencatatan password pada log, serta mengatur proteksi CSRF untuk permintaan yang memakai cookie.

## Batas integrasi saat ini

Repo ini hanya menyediakan klien frontend untuk tiga endpoint autentikasi di atas. Implementasi backend belum ada. API tagihan, pembuatan VA/QRIS, webhook pembayaran, dan pembaruan status UKT di MikaStorage tetap perlu dibuat terpisah setelah kontrak MikaStorage dan penyedia pembayaran tersedia.
