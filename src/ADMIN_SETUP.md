# Panduan Setup Admin ZyfaTech

## Cara Membuat Akun Admin

Untuk membuat akun admin pertama kali, gunakan API endpoint signup dengan parameter `isAdmin: true`.

### Menggunakan Console Browser:

1. Buka Developer Console (F12) di browser
2. Paste dan jalankan script berikut:

```javascript
const projectId = 'YOUR_PROJECT_ID'; // Ganti dengan project ID Anda
const publicAnonKey = 'YOUR_ANON_KEY'; // Ganti dengan anon key Anda

fetch(`https://${projectId}.supabase.co/functions/v1/make-server-f75a8938/signup`, {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${publicAnonKey}`
  },
  body: JSON.stringify({
    email: 'admin@zyfatech.com',
    password: 'admin123',
    name: 'Admin ZyfaTech',
    isAdmin: true
  })
})
.then(r => r.json())
.then(data => console.log('Admin created:', data))
.catch(err => console.error('Error:', err));
```

### Atau menggunakan curl:

```bash
curl -X POST https://YOUR_PROJECT_ID.supabase.co/functions/v1/make-server-f75a8938/signup \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_ANON_KEY" \
  -d '{
    "email": "admin@zyfatech.com",
    "password": "admin123",
    "name": "Admin ZyfaTech",
    "isAdmin": true
  }'
```

## Login sebagai Admin

Setelah akun admin dibuat:

1. Buka aplikasi ZyfaTech
2. Di halaman login, klik tombol **"Login sebagai Admin"** (dengan icon shield)
3. Masukkan email dan password admin
4. Anda akan diarahkan ke Admin Dashboard

## Kredensial Admin Default

Jika mengikuti panduan di atas:
- **Email**: admin@zyfatech.com
- **Password**: admin123

⚠️ **PENTING**: Ganti password default setelah login pertama kali untuk keamanan!

## Fitur Admin Dashboard

### 1. Kelola Kursus
- Tambah kursus baru
- Edit kursus yang ada
- Hapus kursus
- Tambah/edit video pembelajaran untuk setiap kursus

### 2. Member Area
- Lihat semua member yang terdaftar
- Lihat jumlah kursus yang dimiliki setiap member
- Lihat tanggal bergabung member

### 3. Kelola Pembayaran
- Lihat permintaan pembayaran dari user
- Lihat bukti transfer yang diupload
- Approve pembayaran (otomatis memberikan akses kursus)
- Reject pembayaran jika tidak valid

## Flow Pembayaran

1. **User** memilih kursus yang ingin dibeli
2. **User** upload bukti transfer via form pembayaran
3. **Admin** melihat permintaan di halaman "Kelola Pembayaran"
4. **Admin** melihat bukti transfer dan memverifikasi
5. **Admin** approve → User otomatis mendapat akses kursus
6. **User** bisa langsung mengakses kursus dari "Kursus Saya"

## Tips

- Pastikan thumbnail kursus menggunakan URL gambar yang valid
- URL YouTube harus berupa URL video yang valid
- Untuk testing cepat, gunakan fitur "Tambahkan Kursus Demo" di user dashboard
