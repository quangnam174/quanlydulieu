@echo off
echo ===== Khởi động server Node.js =====

REM Chạy server trong nền (ẩn CMD)
start /min node server.js

REM Chờ vài giây cho server khởi động
timeout /t 2 >nul

REM Mở trình duyệt mặc định vào localhost:3000
start http://localhost:3000

echo ===== Server đã chạy và mở trình duyệt =====
exit