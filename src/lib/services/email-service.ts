import { Resend } from 'resend';

function getResendClient(): Resend | null {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey || apiKey.startsWith('re_xxx')) return null;
  return new Resend(apiKey);
}

const FROM_EMAIL = process.env.EMAIL_FROM || 'PERSONA Atelier <atelier@persona.id>';
const APP_URL = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';

function wrapEmailLayout(title: string, bodyHtml: string): string {
  return `
  <!DOCTYPE html>
  <html lang="id">
  <body style="margin:0;padding:0;background-color:#F8F5F0;font-family:'Helvetica Neue',Arial,sans-serif;color:#292929;">
    <table width="100%" cellpadding="0" cellspacing="0" style="padding:36px 16px;">
      <tr>
        <td align="center">
          <table width="600" cellpadding="0" cellspacing="0" style="background-color:#FCFBF8;border:1px solid #E9DFD2;border-radius:20px;overflow:hidden;">
            <tr>
              <td style="background-color:#342824;padding:30px 36px;color:#F8F5F0;">
                <div style="font-family:Georgia,serif;font-size:24px;letter-spacing:6px;">PERSONA</div>
                <div style="font-size:11px;letter-spacing:2px;color:#D8B9AD;margin-top:6px;">DISCOVER YOUR COLORS. DEFINE YOUR STYLE.</div>
              </td>
            </tr>
            <tr>
              <td style="padding:36px;">
                <h1 style="margin:0 0 16px 0;font-family:Georgia,serif;font-weight:500;font-size:26px;color:#493A34;">${title}</h1>
                ${bodyHtml}
              </td>
            </tr>
            <tr>
              <td style="background-color:#F2ECE3;padding:20px 36px;font-size:11px;color:#6E625B;line-height:1.6;">
                Email ini dikirim secara aman oleh PERSONA Atelier. Tautan laporan dilindungi autentikasi akun Anda dan tidak dapat diakses publik.
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
  </html>`;
}

export async function sendWelcomeEmail(params: { to: string; fullName: string }) {
  const resend = getResendClient();
  if (!resend) return { sent: false, reason: 'RESEND_API_KEY not configured' };

  const html = wrapEmailLayout(
    `Selamat Datang di PERSONA, ${params.fullName}`,
    `<p style="font-size:14px;line-height:1.7;color:#292929;">
      Akun PERSONA Atelier Anda telah aktif. Kini Anda dapat mengunggah foto ber-pencahayaan alami, melengkapi kuesioner gaya, dan menerima analisis warna personal serta rekomendasi fashion yang dirancang khusus untuk Anda.
    </p>
    <p style="margin:24px 0;">
      <a href="${APP_URL}/analyze" style="display:inline-block;background-color:#493A34;color:#F8F5F0;text-decoration:none;padding:12px 26px;border-radius:999px;font-size:13px;">Mulai Analisis Personal Anda</a>
    </p>`
  );

  await resend.emails.send({
    from: FROM_EMAIL,
    to: params.to,
    subject: 'Selamat Datang di PERSONA — Temukan Warnamu. Definisikan Gayamu.',
    html,
  });
  return { sent: true };
}

export async function sendAnalysisCompletedEmail(params: {
  to: string;
  fullName: string;
  analysisId: string;
  seasonHint: string;
}) {
  const resend = getResendClient();
  if (!resend) return { sent: false, reason: 'RESEND_API_KEY not configured' };

  const html = wrapEmailLayout(
    'Analisis Gaya Personal Anda Telah Siap',
    `<p style="font-size:14px;line-height:1.7;color:#292929;">
      Halo ${params.fullName}, mesin analisis AI PERSONA telah menyelesaikan pembacaan personal color, warna &amp; gaya hijab sesuai bentuk wajah, makeup, dan 10+ kombinasi outfit modest Anda (arah musim warna: <strong>${params.seasonHint}</strong>).
    </p>
    <p style="margin:24px 0;">
      <a href="${APP_URL}/checkout/${params.analysisId}" style="display:inline-block;background-color:#493A34;color:#F8F5F0;text-decoration:none;padding:12px 26px;border-radius:999px;font-size:13px;">Lihat Pratinjau &amp; Buka Laporan</a>
    </p>`
  );

  await resend.emails.send({
    from: FROM_EMAIL,
    to: params.to,
    subject: 'Pratinjau Analisis Gaya PERSONA Anda Siap Dibuka',
    html,
  });
  return { sent: true };
}

export async function sendReportDeliveryEmail(params: {
  to: string;
  fullName: string;
  analysisId: string;
  packageName: string;
  subcategory: string;
  pdfBytes?: Uint8Array;
}) {
  const resend = getResendClient();
  if (!resend) return { sent: false, reason: 'RESEND_API_KEY not configured' };

  const html = wrapEmailLayout(
    `Laporan PERSONA Anda Telah Terbuka — ${params.subcategory}`,
    `<p style="font-size:14px;line-height:1.7;color:#292929;">
      Terima kasih ${params.fullName}. Pembayaran Anda untuk paket <strong>${params.packageName}</strong> telah terverifikasi secara aman.
    </p>
    <p style="font-size:14px;line-height:1.7;color:#292929;">
      Laporan lengkap Anda kini dapat diakses kapan saja melalui akun PERSONA Anda${params.pdfBytes ? ', dan salinan PDF editorial telah dilampirkan pada email ini.' : '.'}
    </p>
    <p style="margin:24px 0;">
      <a href="${APP_URL}/report/${params.analysisId}" style="display:inline-block;background-color:#493A34;color:#F8F5F0;text-decoration:none;padding:12px 26px;border-radius:999px;font-size:13px;">Buka Dossier Online Anda</a>
    </p>`
  );

  await resend.emails.send({
    from: FROM_EMAIL,
    to: params.to,
    subject: `Dossier PERSONA Anda Siap: ${params.subcategory}`,
    html,
    ...(params.pdfBytes
      ? {
          attachments: [
            {
              filename: `PERSONA-Style-Dossier-${params.analysisId.slice(0, 8)}.pdf`,
              content: Buffer.from(params.pdfBytes),
            },
          ],
        }
      : {}),
  });
  return { sent: true };
}

export async function sendPaymentReceivedEmail(params: {
  to: string;
  fullName: string;
  orderId: string;
  amountFormatted: string;
  paymentMethodLabel: string;
  confirmationNote?: string;
}) {
  const resend = getResendClient();
  if (!resend) return { sent: false, reason: 'RESEND_API_KEY not configured' };

  const html = wrapEmailLayout(
    'Konfirmasi Pembayaran Anda Telah Kami Terima',
    `<p style="font-size:14px;line-height:1.7;color:#292929;">
      Halo <strong>${params.fullName}</strong>, terima kasih telah melakukan pendaftaran Member PERSONA.
    </p>
    <div style="background-color:#F8F5F0;border:1px solid #E9DFD2;border-radius:14px;padding:18px 20px;margin:20px 0;font-size:13px;line-height:1.8;">
      <div><strong>No. Pendaftaran:</strong> ${params.orderId}</div>
      <div><strong>Metode Pembayaran:</strong> ${params.paymentMethodLabel}</div>
      <div><strong>Nominal:</strong> ${params.amountFormatted}</div>
      <div><strong>Status:</strong> Menunggu Verifikasi Admin</div>
    </div>
    <p style="font-size:14px;line-height:1.7;color:#292929;">
      ${params.confirmationNote || 'Tim admin kami sedang memverifikasi pembayaran Anda. Segera setelah terverifikasi, Anda akan menerima email balasan berisi Username dan Password sementara untuk login dan melakukan analisis lengkap.'}
    </p>`
  );

  await resend.emails.send({
    from: FROM_EMAIL,
    to: params.to,
    subject: `Konfirmasi Pembayaran Pendaftaran Member PERSONA (${params.orderId})`,
    html,
  });
  return { sent: true };
}

export async function sendMemberCredentialsEmail(params: {
  to: string;
  fullName: string;
  orderId: string;
  username: string;
  temporaryPassword: string;
}) {
  const resend = getResendClient();
  if (!resend) return { sent: false, reason: 'RESEND_API_KEY not configured' };

  const html = wrapEmailLayout(
    'Akun Member PERSONA Anda Sudah Aktif!',
    `<p style="font-size:14px;line-height:1.7;color:#292929;">
      Halo <strong>${params.fullName}</strong>, pembayaran Anda (<strong>${params.orderId}</strong>) telah kami verifikasi. Selamat datang sebagai Member PERSONA!
    </p>
    <p style="font-size:14px;line-height:1.7;color:#292929;">
      Gunakan detail akun sementara berikut untuk masuk ke website PERSONA:
    </p>
    <div style="background-color:#F8F5F0;border:1px solid #D8B9AD;border-radius:14px;padding:20px 22px;margin:20px 0;font-size:14px;line-height:1.9;">
      <div><strong>Username:</strong> <code style="font-family:monospace;font-size:15px;color:#493A34;">${params.username}</code></div>
      <div><strong>Email Login:</strong> <code style="font-family:monospace;font-size:14px;color:#493A34;">${params.to}</code></div>
      <div><strong>Password Sementara:</strong> <code style="font-family:monospace;font-size:15px;color:#493A34;">${params.temporaryPassword}</code></div>
    </div>
    <p style="font-size:13px;line-height:1.7;color:#6E625B;">
      Setelah login, Anda dapat mengganti password sementara tersebut dan langsung menjalankan <strong>Analisis Ulang Secara Lengkap</strong> untuk membuka seluruh 12 bagian laporan (Palet 12 Warna + Warna Hijab HEX, Gaya Lipatan Hijab, Busana Modest, Makeup, 10+ Kombinasi Outfit, dan Unduh PDF Editorial).
    </p>
    <p style="margin:24px 0;">
      <a href="${APP_URL}/auth/login" style="display:inline-block;background-color:#493A34;color:#F8F5F0;text-decoration:none;padding:13px 28px;border-radius:999px;font-size:13px;">Login ke Akun Member Sekarang</a>
    </p>`
  );

  await resend.emails.send({
    from: FROM_EMAIL,
    to: params.to,
    subject: 'Akun Member PERSONA Aktif — Username & Password Sementara Anda',
    html,
  });
  return { sent: true };
}

