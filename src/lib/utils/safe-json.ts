/**
 * Safely parses a fetch Response as JSON without throwing opaque
 * "Unexpected end of JSON input" errors when a server returns an empty or HTML body.
 */
export async function parseJsonResponse<T = Record<string, unknown>>(
  res: Response
): Promise<{ data: T | null; rawText: string }> {
  const rawText = await res.text();
  if (!rawText || !rawText.trim()) {
    return { data: null, rawText: '' };
  }
  try {
    return { data: JSON.parse(rawText) as T, rawText };
  } catch {
    return { data: null, rawText };
  }
}

export function buildResponseError(
  res: Response,
  data: { error?: string } | null,
  rawText: string,
  fallback: string
): string {
  if (data?.error) {
    return data.error;
  }
  const snippet = rawText
    .replace(/<[^>]*>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 140);
  if (snippet) {
    return `${fallback} (HTTP ${res.status}: ${snippet})`;
  }
  return `${fallback} (HTTP ${res.status} — respons server kosong. Pastikan Environment Variables di Vercel sudah di-save & Redeploy.)`;
}
