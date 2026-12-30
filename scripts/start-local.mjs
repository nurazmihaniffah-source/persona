#!/usr/bin/env node
import fs from 'fs';
import path from 'path';
import { spawnSync, spawn } from 'child_process';

const rootDir = process.cwd();
const envExamplePath = path.join(rootDir, '.env.example');
const envLocalPath = path.join(rootDir, '.env.local');

console.log('\n====================================================');
console.log('  PERSONA — Localhost Starter');
console.log('====================================================\n');

// 1. Auto-create .env.local for localhost dev mode if missing
if (!fs.existsSync(envLocalPath) && fs.existsSync(envExamplePath)) {
  const template = fs.readFileSync(envExamplePath, 'utf8');
  const localContent = template.replace(
    'NEXT_PUBLIC_DEV_DEMO_MODE=false',
    'NEXT_PUBLIC_DEV_DEMO_MODE=true'
  );
  fs.writeFileSync(envLocalPath, localContent, 'utf8');
  console.log('[OK] File .env.local dibuat otomatis (NEXT_PUBLIC_DEV_DEMO_MODE=true).');
  console.log('     Anda bisa mengisi kunci Firebase, Gemini, & Midtrans kapan saja di .env.local.\n');
} else {
  console.log('[OK] Menggunakan file .env.local yang sudah ada.\n');
}

// 2. Ensure node_modules exists
if (!fs.existsSync(path.join(rootDir, 'node_modules'))) {
  console.log('[...] Menginstall dependensi (npm install)...');
  const install = spawnSync(process.platform === 'win32' ? 'npm.cmd' : 'npm', ['install'], {
    cwd: rootDir,
    stdio: 'inherit',
  });
  if (install.status !== 0) {
    console.error('\n[ERROR] npm install gagal. Pastikan Node.js versi 20/22 terpasang.');
    process.exit(1);
  }
}

console.log('[OK] Menjalankan server lokal PERSONA...');
console.log('     Setelah muncul "Ready", buka di browser Anda:');
console.log('     -> http://localhost:3000');
console.log('     -> http://localhost:3000/report/sample  (Contoh Laporan & Unduh PDF)');
console.log('     -> http://localhost:3000/auth/login     (Masuk Mode Dev Lokal)\n');

const nextBin = process.platform === 'win32' ? 'npx.cmd' : 'npx';
const child = spawn(nextBin, ['next', 'dev', '-H', '127.0.0.1', '-p', '3000'], {
  cwd: rootDir,
  stdio: 'inherit',
  env: { ...process.env },
});

child.on('exit', (code) => {
  process.exit(code ?? 0);
});
