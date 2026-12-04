import { createHmac } from 'node:crypto';

export const CREDITS_RECORD = 'agione-dsh/system-api';
import { OFFICIAL_ORIGIN } from './site.js';

const QUOTA_PATH = '/hyperone/financial/api/finance/v1/member-quotas/mine/query-overview';
export const QUOTA_URL = `${OFFICIAL_ORIGIN}${QUOTA_PATH}`;
const BODY = '{"pageIndex":1,"pageSize":1}';
const MAX_BYTES = 256 * 1024;
const TIMEOUT_MS = 10_000;

export function validSystemPair(pair) {
  return typeof pair?.ak === 'string' && /^ak-[a-z0-9_-]{8,125}$/iu.test(pair.ak)
    && typeof pair?.sk === 'string' && /^sk-[a-z0-9_-]{8,125}$/iu.test(pair.sk);
}

// Preserve JSON number literals before JS floating point can round them.
async function readQuotaBody(response) {
  if (!response.body || Number(response.headers.get('content-length')) > MAX_BYTES) {
    await response.body?.cancel().catch(() => {});
    throw Error('invalid quota body');
  }
  const reader = response.body.getReader();
  const decoder = new TextDecoder('utf-8', { fatal: true });
  let bytes = 0, text = '';
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      bytes += value.byteLength;
      if (bytes > MAX_BYTES) throw Error('quota body too large');
      text += decoder.decode(value, { stream: true });
    }
    return JSON.parse(text + decoder.decode(), (key, value, context) =>
      typeof value === 'number' && (key === 'grantedQuota' || key === 'usedQuota') ? context?.source : value);
  } finally { await reader.cancel().catch(() => {}); }
}

function decimal(value) {
  const parts = typeof value === 'string' && value.length <= 64 && /^(0|[1-9]\d*)(?:\.(\d+))?(?:e([+-]?\d{1,2}))?$/iu.exec(value);
  if (!parts) return undefined;
  const fraction = parts[2] || '';
  let digits = (parts[1] + fraction).replace(/^0+(?=\d)/u, '');
  let scale = fraction.length - Number(parts[3] || 0);
  if (/^0+$/u.test(digits)) return { units: 0n, scale: 0, text: '0' };
  while (scale > 0 && digits.endsWith('0')) { digits = digits.slice(0, -1); scale--; }
  if (scale > 24 || digits.length - scale > 24) return undefined;
  if (scale < 0) { digits += '0'.repeat(-scale); scale = 0; }
  const units = BigInt(digits);
  return { units, scale, text: renderDecimal(units, scale) };
}

function renderDecimal(units, scale) {
  const digits = units.toString().padStart(scale + 1, '0');
  if (scale === 0) return digits;
  const fraction = digits.slice(-scale).replace(/0+$/u, '');
  return digits.slice(0, -scale) + (fraction ? '.' + fraction : '');
}

function difference(limit, used) {
  const scale = Math.max(limit.scale, used.scale);
  const units = limit.units * 10n ** BigInt(scale - limit.scale) - used.units * 10n ** BigInt(scale - used.scale);
  return renderDecimal(units > 0n ? units : 0n, scale);
}

const isRecord = value => value !== null && typeof value === 'object' && !Array.isArray(value);
function isDay(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/u.test(value)) return false;
  const date = new Date(value + 'T00:00:00.000Z');
  return Number.isFinite(date.valueOf()) && date.toISOString().slice(0, 10) === value;
}

const rejected = status => status === 401 ? 'invalid-auth' : status === 403 ? 'denied' : status === 404 || status === 405 ? 'unsupported' : status === 429 ? 'rate-limited' : undefined;

export function quotaFrom(body, checkedAt) {
  const status = rejected(body?.status);
  if (status) return { status };
  if (!isRecord(body) || body.status !== 200) return { status: 'error' };
  const rows = body.result?.page?.data;
  if (!Array.isArray(rows) || rows.length > 1) return { status: 'unsupported' };
  if (!rows.length) return { status: 'empty' };
  const row = rows[0];
  const quota = row?.quota;
  if (!isRecord(quota)) return { status: 'unsupported' };
  const used = decimal(quota.usedQuota);
  const unlimited = quota.grantedQuota == null; // Official UI: omitted or null grant is unlimited.
  const limit = unlimited ? undefined : decimal(quota.grantedQuota);
  if (!used || (!unlimited && !limit)) return { status: 'unsupported' };
  const start = row.currentWindowStart, end = row.currentWindowEnd;
  return { status: 'verified', used: used.text, limit: limit?.text ?? null,
    remaining: limit ? difference(limit, used) : null,
    ...(isDay(start) && isDay(end) && start <= end ? { period: `${start} ~ ${end}` } : {}), checkedAt };
}

export async function queryPersonalCredits(pair, signal, now = Date.now, origin = OFFICIAL_ORIGIN) {
  if (!validSystemPair(pair)) return { status: 'invalid-key' };
  const deadline = AbortSignal.timeout(TIMEOUT_MS);
  const combined = signal ? AbortSignal.any([signal, deadline]) : deadline;
  try {
    combined.throwIfAborted();
    const timestamp = String(now());
    const sign = createHmac('sha256', pair.sk).update('POST' + BODY + timestamp + pair.ak + pair.sk, 'utf8').digest('hex');
    const response = await fetch(`${origin}${QUOTA_PATH}`, { method: 'POST', body: BODY, redirect: 'error', credentials: 'omit', signal: combined,
      headers: { Accept: 'application/json', 'Content-Type': 'application/json', 'x-request-verify-type': 'HmacSHA256',
        'x-request-access-key': pair.ak, 'x-request-timestamp': timestamp, 'x-request-sign': sign } });
    if (response.redirected || !response.ok) {
      await response.body?.cancel().catch(() => {});
      return { status: response.redirected ? 'error' : rejected(response.status) ?? 'error' };
    }
    try {
      const body = await readQuotaBody(response);
      combined.throwIfAborted();
      return quotaFrom(body, new Date(now()).toISOString());
    } catch { return { status: deadline.aborted ? 'timeout' : signal?.aborted ? 'error' : 'unsupported' }; }
  } catch { return { status: deadline.aborted ? 'timeout' : 'error' }; }
}
