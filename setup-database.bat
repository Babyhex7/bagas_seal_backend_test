@echo off
echo ========================================
echo Setup Database PostgreSQL
echo ========================================
echo.

set /p PGPASSWORD="Masukkan password PostgreSQL Anda: "

echo.
echo Membuat database chatbot_db...
"C:\Program Files\PostgreSQL\17\bin\psql.exe" -U postgres -c "DROP DATABASE IF EXISTS chatbot_db;"
"C:\Program Files\PostgreSQL\17\bin\psql.exe" -U postgres -c "CREATE DATABASE chatbot_db;"

if %ERRORLEVEL% EQU 0 (
    echo.
    echo ✓ Database chatbot_db berhasil dibuat!
    echo.
    echo Silakan lanjutkan dengan:
    echo   1. npm run build
    echo   2. node ace migration:run
    echo   3. npm run dev
) else (
    echo.
    echo ✗ Gagal membuat database. Periksa password Anda.
)

pause
