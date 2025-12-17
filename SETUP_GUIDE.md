# 🚀 Panduan Instalasi dan Setup Project

## Langkah-langkah Setup Lengkap

### 1️⃣ Setup Database PostgreSQL

#### A. Pastikan PostgreSQL Sudah Running

```powershell
# Check PostgreSQL service
Get-Service -Name "*postgres*"
```

#### B. Buat Database `chatbot_db`

**Opsi 1: Via Command Line (psql)**

```powershell
# Ganti password sesuai dengan password PostgreSQL Anda
psql -U postgres -c "CREATE DATABASE chatbot_db;"
```

**Opsi 2: Via pgAdmin (GUI)**

1. Buka pgAdmin
2. Connect ke PostgreSQL server
3. Klik kanan pada "Databases" → "Create" → "Database"
4. Nama database: `chatbot_db`
5. Click "Save"

**Opsi 3: Via SQL Shell**

1. Buka SQL Shell (psql) dari Start Menu
2. Tekan Enter untuk default (server, database, port, username)
3. Masukkan password PostgreSQL Anda
4. Jalankan command:

```sql
CREATE DATABASE chatbot_db;
```

#### C. Update File `.env` dengan Password PostgreSQL Anda

Edit file `.env` dan sesuaikan password:

```env
PG_PASSWORD=your_actual_postgres_password
```

---

### 2️⃣ Install Dependencies

```powershell
npm install
```

Tunggu hingga selesai (akan ada beberapa warnings, itu normal).

---

### 3️⃣ Jalankan Database Migration

Setelah database `chatbot_db` dibuat, jalankan migration untuk membuat tabel:

```powershell
# Compile TypeScript dulu
npm run build

# Jalankan migration
node build/commands migration:run
```

**Atau manual dengan node:**

```powershell
node -e "require('@adonisjs/lucid/build/commands').default()"
```

---

### 4️⃣ Jalankan Server

#### Development Mode (dengan auto-reload):

```powershell
npm run dev
```

#### Production Mode:

```powershell
npm run build
npm start
```

Server akan berjalan di: **http://localhost:3333**

---

### 5️⃣ Test API

#### Opsi 1: Menggunakan REST Client Extension (Recommended)

1. Install extension **REST Client** (humao.rest-client) di VS Code
2. Buka file `api-test.rest`
3. Klik "Send Request" di atas setiap request

#### Opsi 2: Menggunakan PowerShell

**Test Health Check:**

```powershell
Invoke-WebRequest -Uri "http://localhost:3333" -Method GET | Select-Object Content
```

**Test POST Question:**

```powershell
$body = @{
    question = "ada layanan apa di majadigi?"
    session_id = "test-001"
} | ConvertTo-Json

Invoke-WebRequest -Uri "http://localhost:3333/api/questions" `
    -Method POST `
    -ContentType "application/json" `
    -Body $body
```

**Test GET Conversations (dengan auth):**

```powershell
Invoke-WebRequest -Uri "http://localhost:3333/api/conversations" `
    -Method GET `
    -Headers @{"Authorization"="Bearer seal_test_api_key_2025"}
```

---

## 🔧 Troubleshooting

### Error: "Cannot connect to database"

**Solusi:**

1. Pastikan PostgreSQL service running:
   ```powershell
   Get-Service -Name "*postgres*"
   ```
2. Check password di file `.env` sudah benar
3. Pastikan database `chatbot_db` sudah dibuat

### Error: "Migration failed"

**Solusi:**

```powershell
# Drop dan buat ulang database
psql -U postgres -c "DROP DATABASE IF EXISTS chatbot_db;"
psql -U postgres -c "CREATE DATABASE chatbot_db;"

# Jalankan ulang migration
npm run build
node build/commands migration:run
```

### Error: "Port 3333 already in use"

**Solusi:**

1. Ubah PORT di file `.env`:
   ```env
   PORT=3334
   ```
2. Atau kill process yang menggunakan port 3333:
   ```powershell
   Get-NetTCPConnection -LocalPort 3333 | Select-Object -ExpandProperty OwningProcess | Stop-Process -Force
   ```

### Error: TypeScript compilation errors

**Solusi:**

1. Pastikan semua dependencies sudah terinstall:
   ```powershell
   npm install
   ```
2. Clean build folder dan build ulang:
   ```powershell
   Remove-Item -Recurse -Force build
   npm run build
   ```

---

## 📊 Database Schema

Setelah migration berhasil, akan ada 2 tabel:

### Tabel: `conversations`

```sql
CREATE TABLE conversations (
    id SERIAL PRIMARY KEY,
    uuid UUID UNIQUE NOT NULL,
    session_id VARCHAR(100) NOT NULL,
    last_message TEXT,
    created_at TIMESTAMP NOT NULL,
    updated_at TIMESTAMP NOT NULL
);

CREATE INDEX idx_conversations_session_id ON conversations(session_id);
CREATE INDEX idx_conversations_created_at ON conversations(created_at);
```

### Tabel: `messages`

```sql
CREATE TABLE messages (
    id SERIAL PRIMARY KEY,
    uuid UUID UNIQUE NOT NULL,
    conversation_id INTEGER REFERENCES conversations(id) ON DELETE CASCADE,
    sender_type VARCHAR(10) NOT NULL CHECK (sender_type IN ('user', 'bot')),
    message TEXT NOT NULL,
    metadata JSONB,
    created_at TIMESTAMP NOT NULL,
    updated_at TIMESTAMP NOT NULL
);

CREATE INDEX idx_messages_conversation_id ON messages(conversation_id);
CREATE INDEX idx_messages_conversation_created ON messages(conversation_id, created_at);
```

---

## 🎯 Quick Start (Ringkasan)

```powershell
# 1. Buat database (via SQL Shell atau pgAdmin)
# CREATE DATABASE chatbot_db;

# 2. Edit .env dengan password PostgreSQL Anda

# 3. Install dependencies
npm install

# 4. Build project
npm run build

# 5. Jalankan migration
node ace migration:run

# 6. Jalankan server
npm run dev
```

---

## 📞 Bantuan Lebih Lanjut

Jika masih ada masalah:

1. **Cek log error** di console saat server berjalan
2. **Cek PostgreSQL logs** di Event Viewer (Windows)
3. **Pastikan semua environment variables** di `.env` sudah benar
4. **Test koneksi database** dengan psql:
   ```powershell
   psql -U postgres -d chatbot_db
   ```

---

**Happy Coding! 🚀**
