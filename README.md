# NLP-CS_BOT

Bot WhatsApp AI bernama Diki yang dirancang untuk menjawab pesan dengan gaya santai dan ramah seperti anak muda asli. Bot ini menggunakan AI dari OpenRouter untuk menghasilkan respons yang natural dan terintegrasi dengan WhatsApp melalui WAHA API.

## Fitur

- **Respons AI**: Menggunakan model GPT-4o-mini dari OpenRouter untuk menghasilkan jawaban yang kreatif dan kontekstual.
- **Persona Khusus**: Bot memiliki persona sebagai Diki, laki-laki 26 tahun, dengan gaya bahasa santai dan sopan.
- **Interaksi WhatsApp**: Terintegrasi dengan WhatsApp melalui webhook dan WAHA API.
- **Buffering Pesan**: Mengumpulkan pesan dalam buffer untuk menghindari spam dan memberikan respons yang lebih baik.
- **Delay Acak**: Menambahkan delay acak antara 30-60 detik sebelum merespons untuk meniru perilaku manusia.
- **Penanganan Khusus**: Respons khusus untuk panggilan sayang, pertanyaan tentang pacar, pekerjaan, hobi, dll.

## Struktur Proyek

```
NLP-CS_BOT/
├── Dockerfile          # File untuk containerisasi aplikasi menggunakan Docker
├── package.json        # File konfigurasi Node.js dengan dependensi dan script
├── vercel.json         # Konfigurasi untuk deployment di Vercel
└── webhook.js          # File utama server webhook Express.js
```

- **webhook.js**: Berisi logika utama bot, termasuk penanganan webhook, sesi chat, dan integrasi dengan OpenRouter dan WAHA API.
- **package.json**: Mendefinisikan dependensi seperti `axios`, `express`, `dotenv`, dll.
- **Dockerfile**: Menggunakan Node.js 18, menginstall dependensi, dan menjalankan aplikasi pada port 5000.
- **vercel.json**: Konfigurasi untuk deploy ke Vercel sebagai serverless function.

## Prasyarat

- Node.js versi 18 atau lebih tinggi
- Docker (opsional, untuk containerisasi)
- Akun OpenRouter dengan API key
- WAHA API URL dan konfigurasi WhatsApp

## Instalasi

1. Clone repositori ini:
   ```
   git clone <url-repositori>
   cd NLP-CS_BOT
   ```

2. Install dependensi:
   ```
   npm install
   ```

3. Buat file `.env` di root direktori dan isi dengan variabel lingkungan:
   ```
   OPENROUTER_API_KEY=your_openrouter_api_key
   WAHA_API_URL=your_waha_api_url
   PORT=5000
   ```

## Menjalankan

### Menggunakan Node.js

```
npm start
```

Server akan berjalan di `http://localhost:5000`.

### Menggunakan Docker

1. Build image:
   ```
   docker build -t nlp-cs-bot .
   ```

2. Jalankan container:
   ```
   docker run -p 5000:5000 --env-file .env nlp-cs-bot
   ```

## Deployment

### Menggunakan Vercel

1. Install Vercel CLI:
   ```
   npm install -g vercel
   ```

2. Deploy:
   ```
   vercel
   ```

   Ikuti instruksi untuk mengatur environment variables di Vercel dashboard.

### Menggunakan Docker di Server

Build dan jalankan container seperti di atas, pastikan port 5000 terbuka.

## Cara Kerja

1. Bot menerima webhook dari WhatsApp melalui endpoint `/webhook`.
2. Pesan disimpan dalam buffer dan dikumpulkan selama delay acak.
3. Setelah delay, pesan dikirim ke OpenRouter API untuk menghasilkan respons AI.
4. Respons dikirim kembali ke WhatsApp melalui WAHA API.

## Kontribusi

Silakan buat issue atau pull request untuk kontribusi.

## Lisensi

ISC