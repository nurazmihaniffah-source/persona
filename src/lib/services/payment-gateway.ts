import crypto from 'crypto';
import type { PaymentGateway } from '@/types/persona';

export interface CreateCheckoutParams {
  orderId: string;
  amount: number;
  packageName: string;
  customerName: string;
  customerEmail: string;
  analysisId: string;
}

export interface CreateCheckoutResult {
  gateway: PaymentGateway;
  checkoutUrl: string;
  snapToken?: string;
  transactionReference: string;
}

export function getActivePaymentGateway(): PaymentGateway {
  return process.env.PAYMENT_GATEWAY === 'xendit' ? 'xendit' : 'midtrans';
}

export async function createPaymentSession(
  params: CreateCheckoutParams
): Promise<CreateCheckoutResult> {
  const gateway = getActivePaymentGateway();
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';

  if (gateway === 'midtrans') {
    const serverKey = process.env.MIDTRANS_SERVER_KEY;
    if (!serverKey || serverKey.includes('xxxx')) {
      throw new Error(
        'MIDTRANS_SERVER_KEY belum dikonfigurasi pada server. Lengkapi kunci Midtrans Sandbox/Production di environment variables.'
      );
    }

    const isProd = process.env.MIDTRANS_IS_PRODUCTION === 'true';
    const baseUrl = isProd
      ? 'https://app.midtrans.com/snap/v1/transactions'
      : 'https://app.sandbox.midtrans.com/snap/v1/transactions';

    const authHeader = Buffer.from(`${serverKey}:`).toString('base64');

    const res = await fetch(baseUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        Authorization: `Basic ${authHeader}`,
      },
      body: JSON.stringify({
        transaction_details: {
          order_id: params.orderId,
          gross_amount: Math.round(params.amount),
        },
        item_details: [
          {
            id: params.analysisId.slice(0, 48),
            price: Math.round(params.amount),
            quantity: 1,
            name: params.packageName.slice(0, 50),
          },
        ],
        customer_details: {
          first_name: params.customerName,
          email: params.customerEmail,
        },
        enabled_payments: [
          'qris',
          'gopay',
          'shopeepay',
          'bca_va',
          'bni_va',
          'bri_va',
          'echannel',
          'permata_va',
          'other_va',
          'bank_transfer',
        ],
        callbacks: {
          finish: `${appUrl}/checkout/${params.analysisId}?order_id=${params.orderId}&status=checking`,
        },
      }),
    });

    const data = await res.json();
    if (!res.ok || !data.redirect_url) {
      throw new Error(
        `Midtrans gagal membuat sesi pembayaran: ${data.error_messages?.join(', ') || res.statusText}`
      );
    }

    return {
      gateway: 'midtrans',
      checkoutUrl: data.redirect_url,
      snapToken: data.token,
      transactionReference: params.orderId,
    };
  }

  // Xendit Invoice API v2
  const xenditKey = process.env.XENDIT_SECRET_KEY;
  if (!xenditKey || xenditKey.includes('xxxx')) {
    throw new Error(
      'XENDIT_SECRET_KEY belum dikonfigurasi pada server. Lengkapi kunci Xendit di environment variables.'
    );
  }

  const authHeader = Buffer.from(`${xenditKey}:`).toString('base64');
  const res = await fetch('https://api.xendit.co/v2/invoices', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Basic ${authHeader}`,
    },
    body: JSON.stringify({
      external_id: params.orderId,
      amount: Math.round(params.amount),
      currency: 'IDR',
      payer_email: params.customerEmail,
      description: `PERSONA — ${params.packageName}`,
      customer: {
        given_names: params.customerName,
        email: params.customerEmail,
      },
      success_redirect_url: `${appUrl}/checkout/${params.analysisId}?order_id=${params.orderId}&status=checking`,
      failure_redirect_url: `${appUrl}/checkout/${params.analysisId}?order_id=${params.orderId}&status=failed`,
    }),
  });

  const data = await res.json();
  if (!res.ok || !data.invoice_url) {
    throw new Error(`Xendit gagal membuat invoice: ${data.message || res.statusText}`);
  }

  return {
    gateway: 'xendit',
    checkoutUrl: data.invoice_url,
    transactionReference: data.id || params.orderId,
  };
}

/**
 * Cryptographic SHA-512 signature verification for Midtrans webhooks.
 * signature_key = SHA512(order_id + status_code + gross_amount + ServerKey)
 */
export function verifyMidtransSignature(payload: {
  order_id: string;
  status_code: string;
  gross_amount: string;
  signature_key: string;
}): boolean {
  const serverKey = process.env.MIDTRANS_SERVER_KEY;
  if (!serverKey || !payload.signature_key) return false;

  const expected = crypto
    .createHash('sha512')
    .update(`${payload.order_id}${payload.status_code}${payload.gross_amount}${serverKey}`)
    .digest('hex');

  const expectedBuf = Buffer.from(expected, 'utf8');
  const providedBuf = Buffer.from(payload.signature_key, 'utf8');
  if (expectedBuf.length !== providedBuf.length) return false;
  return crypto.timingSafeEqual(expectedBuf, providedBuf);
}

/**
 * Constant-time callback token verification for Xendit webhooks.
 */
export function verifyXenditCallbackToken(providedToken: string | null): boolean {
  const expectedToken = process.env.XENDIT_CALLBACK_TOKEN;
  if (!expectedToken || !providedToken) return false;

  const a = Buffer.from(expectedToken, 'utf8');
  const b = Buffer.from(providedToken, 'utf8');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}
