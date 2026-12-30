#!/usr/bin/env node
import fs from 'fs';
import path from 'path';
import { spawnSync, spawn } from 'child_process';

const rootDir = process.cwd();
const envExamplePath = path.join(rootDir, '.env.example');
const envLocalPath = path.join(rootDir, '.env.local');
const isWin = process.platform === 'win32';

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

// 2. Ensure node_modules exists (use shell: true on Windows to avoid CVE-2024-27980 EINVAL on .cmd)
if (!fs.existsSync(path.join(rootDir, 'node_modules'))) {
  console.log('[...] Menginstall dependensi (npm install)...');
  let install = spawnSync('npm', ['install'], {
    cwd: rootDir,
    stdio: 'inherit',
    shell: isWin,
  });

  if (install.error || install.status !== 0) {
    console.log('\n[...] Mencoba ulang dengan --legacy-peer-deps...');
    install = spawnSync('npm', ['install', '--legacy-peer-deps'], {
      cwd: rootDir,
      stdio: 'inherit',
      shell: isWin,
    });
  }

  if (install.error || install.status !== 0) {
    if (install.error) {
      console.error('\n[ERROR Detail]:', install.error.message);
    }
    console.error('\n[ERROR] npm install gagal. Pastikan koneksi internet aktif dan Node.js versi 20/22 terpasang.');
    process.exit(1);
  }
}

console.log('[OK] Menjalankan server lokal PERSONA...');
console.log('     Setelah muncul "Ready", buka di browser Anda:');
console.log('     -> http://localhost:3000');
console.log('     -> http://localhost:3000/report/sample  (Contoh Laporan & Unduh PDF)');
console.log('     -> http://localhost:3000/auth/login     (Masuk Mode Dev Lokal)\n');

const child = spawn('npx', ['next', 'dev', '-H', '127.0.0.1', '-p', '3000'], {
  cwd: rootDir,
  stdio: 'inherit',
  shell: isWin,
  env: { ...process.env },
});

child.on('error', (err) => {
  console.error('\n[ERROR] Gagal menjalankan Next.js dev server:', err.message);
  process.exit(1);
});

child.on('exit', (code) => {
  process.exit(code ?? 0);
});
