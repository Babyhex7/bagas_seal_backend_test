# 🤖 Chatbot API - Backend Test PT SEAL

Backend API untuk sistem chatbot menggunakan **AdonisJS v5** dan **PostgreSQL**. API ini terintegrasi dengan API eksternal Majadigi untuk memberikan respon chatbot yang cerdas.

## 📋 Deskripsi

REST API ini memungkinkan:

- ✅ Mengirim pertanyaan ke chatbot eksternal (Majadigi)
- ✅ Menyimpan conversation dan messages ke database
- ✅ Menampilkan riwayat conversation dengan filter & pagination
- ✅ Menghapus conversation dan messages
- ✅ Basic Authorization menggunakan API Key

## 🛠️ Tech Stack

- **Framework**: AdonisJS v5
- **Database**: PostgreSQL
- **ORM**: Lucid ORM
- **HTTP Client**: Axios
- **Language**: TypeScript
- **Validation**: AdonisJS Validator

## 📁 Struktur Project

```
bagas_seal_backend_test/
├── app/
│   ├── Controllers/Http/
│   │   ├── ConversationsController.ts  # Handle endpoint conversations
│   │   └── MessagesController.ts       # Handle endpoint messages
│   ├── Models/
│   │   ├── Conversation.ts             # Model untuk tabel conversations
│   │   └── Message.ts                  # Model untuk tabel messages
│   ├── Validators/
│   │   ├── CreateQuestionValidator.ts  # Validasi POST questions
│   │   └── GetConversationsValidator.ts # Validasi GET conversations
│   ├── Middleware/
│   │   └── Auth.ts                     # Middleware authorization API Key
│   └── Services/
│       └── ChatbotService.ts           # Service integrasi API eksternal
├── config/
│   ├── app.ts                          # Konfigurasi aplikasi
│   └── database.ts                     # Konfigurasi database
├── database/
│   └── migrations/
│       ├── 1_conversations.ts          # Migration tabel conversations
│       └── 2_messages.ts               # Migration tabel messages
├── start/
│   ├── routes.ts                       # Definisi routes API
│   └── kernel.ts                       # Register middleware
├── .env                                # Environment variables
├── .env.example                        # Template env variables
├── api-test.rest                       # File untuk testing dengan REST Client
├── server.ts                           # Entry point server
├── package.json                        # Dependencies
└── README.md                           # Dokumentasi ini
```

## 🚀 Cara Instalasi

### 1. Clone Repository

```bash
git clone <repository-url>
cd bagas_seal_backend_test
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Setup Database PostgreSQL

Pastikan PostgreSQL sudah terinstall dan berjalan.

**Buat database baru:**

```sql
CREATE DATABASE chatbot_db;
```

### 4. Konfigurasi Environment

Copy file `.env.example` ke `.env`:

```bash
cp .env.example .env
```

Edit file `.env` sesuai konfigurasi Anda:

```env
PORT=3333
HOST=0.0.0.0
NODE_ENV=development
APP_KEY=gZ0FnVWLNOJzGFXXKLwQrB8gCM0GkJWf

# Database PostgreSQL
DB_CONNECTION=pg
PG_HOST=localhost
PG_PORT=5432
PG_USER=postgres
PG_PASSWORD=your_password
PG_DB_NAME=chatbot_db

# API External Majadigi
MAJADIGI_API_URL=https://api.majadigidev.jatimprov.go.id
MAJADIGI_API_ENDPOINT=/api/external/chatbot/send-message

# API Key untuk Authorization
API_KEY=seal_test_api_key_2025
```

### 5. Jalankan Migration

Buat tabel di database:

```bash
node ace migration:run
```

### 6. Jalankan Server

**Development mode (dengan auto-reload):**

```bash
npm run dev
```

**Production mode:**

```bash
npm run build
npm start
```

Server akan berjalan di `http://localhost:3333`

## 📚 API Documentation

### Base URL

```
http://localhost:3333/api
```

### Authentication

Untuk endpoint yang memerlukan auth, gunakan salah satu cara berikut:

**1. Bearer Token di Authorization Header:**

```
Authorization: Bearer seal_test_api_key_2025
```

**2. Custom Header X-API-Key:**

```
X-API-Key: seal_test_api_key_2025
```

---

### 1. **POST /api/questions**

Mengirim pertanyaan ke chatbot.

**Request:**

```http
POST /api/questions
Content-Type: application/json

{
  "question": "ada layanan apa di majadigi?",
  "additional_context": "",
  "session_id": "test-session-001"
}
```

**Response (200):**

```json
{
  "success": true,
  "data": {
    "conversation": {
      "uuid": "123e4567-e89b-12d3-a456-426614174000",
      "session_id": "test-session-001",
      "last_message": "Majadigi menyediakan berbagai layanan...",
      "created_at": "2025-12-17T10:00:00.000Z"
    },
    "messages": [
      {
        "uuid": "msg-uuid-1",
        "sender_type": "user",
        "message": "ada layanan apa di majadigi?",
        "created_at": "2025-12-17T10:00:00.000Z"
      },
      {
        "uuid": "msg-uuid-2",
        "sender_type": "bot",
        "message": "Majadigi menyediakan berbagai layanan...",
        "metadata": {
          "suggest_links": [...]
        },
        "created_at": "2025-12-17T10:00:01.000Z"
      }
    ]
  }
}
```

---

### 2. **GET /api/conversations** 🔒 (Requires Auth)

Menampilkan semua conversation dengan filter & pagination.

**Query Parameters:**

- `page` (optional): Halaman (default: 1)
- `limit` (optional): Jumlah per halaman (default: 10)
- `search` (optional): Cari di last_message atau session_id
- `session_id` (optional): Filter berdasarkan session_id
- `date_from` (optional): Filter tanggal mulai (YYYY-MM-DD)
- `date_to` (optional): Filter tanggal akhir (YYYY-MM-DD)

**Request:**

```http
GET /api/conversations?page=1&limit=10&search=layanan
Authorization: Bearer seal_test_api_key_2025
```

**Response (200):**

```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "uuid": "123e4567-e89b-12d3-a456-426614174000",
      "session_id": "test-session-001",
      "last_message": "Majadigi menyediakan...",
      "created_at": "2025-12-17T10:00:00.000Z",
      "updated_at": "2025-12-17T10:00:00.000Z",
      "$extras": {
        "message_count": 5
      }
    }
  ],
  "meta": {
    "total": 100,
    "per_page": 10,
    "current_page": 1,
    "last_page": 10
  }
}
```

---

### 3. **GET /api/conversations/:uuid** 🔒 (Requires Auth)

Menampilkan detail conversation beserta semua messages.

**Request:**

```http
GET /api/conversations/123e4567-e89b-12d3-a456-426614174000
Authorization: Bearer seal_test_api_key_2025
```

**Response (200):**

```json
{
  "success": true,
  "data": {
    "conversation": {
      "uuid": "123e4567-e89b-12d3-a456-426614174000",
      "session_id": "test-session-001",
      "last_message": "Terima kasih",
      "created_at": "2025-12-17T10:00:00.000Z",
      "updated_at": "2025-12-17T10:05:00.000Z"
    },
    "messages": [
      {
        "uuid": "msg-uuid-1",
        "sender_type": "user",
        "message": "Halo",
        "metadata": null,
        "created_at": "2025-12-17T10:00:00.000Z"
      },
      {
        "uuid": "msg-uuid-2",
        "sender_type": "bot",
        "message": "Halo! Ada yang bisa saya bantu?",
        "metadata": {},
        "created_at": "2025-12-17T10:00:01.000Z"
      }
    ]
  }
}
```

---

### 4. **DELETE /api/conversations/:uuid** 🔒 (Requires Auth)

Menghapus conversation dan semua messages terkait.

**Request:**

```http
DELETE /api/conversations/123e4567-e89b-12d3-a456-426614174000
Authorization: Bearer seal_test_api_key_2025
```

**Response (200):**

```json
{
  "success": true,
  "message": "Conversation berhasil dihapus"
}
```

---

### 5. **DELETE /api/messages/:uuid** 🔒 (Requires Auth)

Menghapus message tertentu.

**Request:**

```http
DELETE /api/messages/msg-uuid-here
Authorization: Bearer seal_test_api_key_2025
```

**Response (200):**

```json
{
  "success": true,
  "message": "Message berhasil dihapus"
}
```

---

## 🧪 Testing API

### Menggunakan REST Client Extension (VS Code)

1. Install extension **REST Client** (humao.rest-client) di VS Code
2. Buka file `api-test.rest`
3. Klik "Send Request" di atas setiap request

File `api-test.rest` sudah berisi semua test case lengkap dengan berbagai skenario.

### Menggunakan cURL

**Test Health Check:**

```bash
curl http://localhost:3333
```

**Test POST Question:**

```bash
curl -X POST http://localhost:3333/api/questions \
  -H "Content-Type: application/json" \
  -d '{
    "question": "ada layanan apa di majadigi?",
    "session_id": "test-001"
  }'
```

**Test GET Conversations (dengan auth):**

```bash
curl http://localhost:3333/api/conversations \
  -H "Authorization: Bearer seal_test_api_key_2025"
```

### Menggunakan Postman

Import collection dari file `api-test.rest` atau buat request manual sesuai dokumentasi di atas.

---

## 📊 Database Schema

### Tabel: `conversations`

| Column       | Type         | Constraints      |
| ------------ | ------------ | ---------------- |
| id           | SERIAL       | PRIMARY KEY      |
| uuid         | UUID         | UNIQUE, NOT NULL |
| session_id   | VARCHAR(100) | NOT NULL, INDEX  |
| last_message | TEXT         | NULLABLE         |
| created_at   | TIMESTAMP    | NOT NULL         |
| updated_at   | TIMESTAMP    | NOT NULL         |

### Tabel: `messages`

| Column          | Type               | Constraints                  |
| --------------- | ------------------ | ---------------------------- |
| id              | SERIAL             | PRIMARY KEY                  |
| uuid            | UUID               | UNIQUE, NOT NULL             |
| conversation_id | INTEGER            | FOREIGN KEY, NOT NULL, INDEX |
| sender_type     | ENUM('user','bot') | NOT NULL                     |
| message         | TEXT               | NOT NULL                     |
| metadata        | JSONB              | NULLABLE                     |
| created_at      | TIMESTAMP          | NOT NULL                     |
| updated_at      | TIMESTAMP          | NOT NULL                     |

**Relasi:**

- `conversations` (1) ----< (N) `messages` (one-to-many)
- Cascade delete: Jika conversation dihapus, semua messages ikut terhapus

---

## ✨ Fitur Unggulan

### ✅ Fitur Wajib (Sudah Diimplementasi)

- [x] POST /questions - Kirim pertanyaan dan simpan ke DB
- [x] GET /conversations - Tampilkan semua conversation
- [x] GET /conversations/:uuid - Tampilkan detail conversation
- [x] Integrasi dengan API Majadigi
- [x] Migration untuk tabel conversations & messages
- [x] Relasi database conversations-messages menggunakan Lucid ORM

### ⭐ Nilai Plus (Sudah Diimplementasi)

- [x] Validasi input menggunakan Validator AdonisJS
- [x] DELETE /conversations/:uuid
- [x] DELETE /messages/:uuid
- [x] Filter & Pagination di GET /conversations
- [x] Basic Authorization menggunakan API Key
- [x] README.md lengkap dengan dokumentasi API
- [x] Error handling yang proper
- [x] Transaction database untuk data consistency
- [x] Komentar fungsi dalam Bahasa Indonesia
- [x] REST Client file untuk testing

---

## 🐛 Troubleshooting

### Error: Cannot connect to database

- Pastikan PostgreSQL sudah berjalan
- Cek konfigurasi database di file `.env`
- Pastikan database `chatbot_db` sudah dibuat

### Error: Migration failed

```bash
# Reset database dan jalankan ulang migration
node ace migration:rollback
node ace migration:run
```

### Error: API Key tidak valid

- Pastikan API Key di request header sama dengan yang di `.env`
- Format: `Authorization: Bearer seal_test_api_key_2025`

### Error: Cannot call external API

- Pastikan koneksi internet aktif
- Cek apakah URL API Majadigi masih valid
- Lihat log error di console untuk detail

---

## 📝 Scripts NPM

```bash
npm run dev              # Jalankan development server dengan auto-reload
npm run build            # Build project untuk production
npm start                # Jalankan production server
npm run migration:run    # Jalankan migration
npm run migration:rollback  # Rollback migration terakhir
npm run migration:refresh   # Rollback semua dan jalankan ulang
```

---

## 🔐 Security Notes

- API Key disimpan di environment variables (jangan commit ke git)
- Gunakan HTTPS di production
- Ganti API Key dengan nilai yang lebih secure di production
- Implementasi rate limiting untuk production
- Validasi input sudah diterapkan untuk mencegah SQL injection

---

## 📞 Support

Jika ada pertanyaan atau masalah, silakan hubungi:

- **Developer**: Bagas
- **Project**: PT SEAL Backend Test
- **Date**: December 2025

---

## 📄 License

This project is created for internship test purposes at PT SEAL.

---

**Happy Coding! 🚀**
