import { z } from 'zod';

const OFFICIAL_ORIGIN = 'https://agione.pro';
const API_PATH = '/hyperone/xapi/api';
const MAX_BYTES = 64 * 1024;
const TIMEOUT_MS = 5_000;

// Compare the raw configured value: URL normalization could hide ports, dot paths or empty ?/# markers.
export function isAgioneKeyUsageBaseURL(value, origin = OFFICIAL_ORIGIN) {
  const LEGACY_BASE = `${origin}${API_PATH}`;
  const BASE = `${LEGACY_BASE}/v1`;
  return value === BASE || value === `${BASE}/` || value === LEGACY_BASE || value === `${LEGACY_BASE}/`;
}

export const keyUsageStatus = z.enum([
  'forbidden', 'unsupported-route', 'no-current-model', 'unconfigured', 'invalid-key', 'denied',
  'unsupported', 'conflict', 'rate-limited', 'timeout', 'stale', 'invalid-response', 'error', 'busy',
]);

const amount = z.string().regex(/^(?:0|[1-9]\d{0,63})(?:\.\d{1,64})?(?![\s\S])/u);
const balance = z.string().regex(/^-?(?:0|[1-9]\d{0,63})(?:\.\d{1,64})?(?![\s\S])/u);
const utc = z.iso.datetime().max(40);
const quotaStatus = z.enum(['UNAVAILABLE', 'EXHAUSTED', 'OVERDRAFT_IN_USE', 'WARNING', 'NORMAL', 'UNLIMITED']);
const resetCycle = z.enum(['DAILY', 'WEEKLY', 'MONTHLY', 'QUARTERLY', 'YEARLY', 'NONE']);
const currency = z.enum(['CREDITS', 'CREDIT', 'CNY', 'USD']);
const alertLevel = z.enum(['NORMAL', 'LOW', 'CRITICAL', 'EMPTY']);
const tenantBalance = z.discriminatedUnion('fetchStatus', [
  z.strictObject({ fetchStatus: z.literal('OK'), currency, balance, alertLevel, asOf: utc }),
  z.strictObject({ fetchStatus: z.literal('FAILED'), currency: z.null(), balance: z.null(), alertLevel: z.null(), asOf: z.null() }),
]);

function quotaSchema(otherLayer, required) {
  const layerType = z.enum(['KEY', otherLayer]);
  const layer = z.strictObject({
    type: layerType, used: amount, configuredLimit: amount.nullable(), hardLimit: amount.nullable(),
    remainingToStop: amount.nullable(), status: quotaStatus, resetCycle: resetCycle.nullable(),
    periodStartedAt: utc.nullable(), nextResetAt: utc.nullable(),
  });
  return z.strictObject({
    effectiveRemaining: amount.nullable(), limitingLayers: z.array(layerType).max(2), status: quotaStatus,
    layers: z.array(layer).min(required ? 2 : 1).max(2),
  }).refine(({ layers, limitingLayers, effectiveRemaining, status }) => {
    const types = new Set(layers.map(layer => layer.type));
    return (effectiveRemaining === null) === (status === 'UNLIMITED')
      && types.has('KEY') && types.size === layers.length && (!required || types.has(otherLayer))
      && new Set(limitingLayers).size === limitingLayers.length && limitingLayers.every(type => types.has(type));
  });
}

const verified = { status: z.literal('verified'), asOf: utc, unit: z.literal('CREDITS') };
export const keyUsageResult = z.union([
  z.strictObject({ ...verified, keyType: z.literal('PERSONAL'), quota: quotaSchema('MEMBER', false), tenantBalance: tenantBalance.optional() }),
  z.strictObject({ ...verified, keyType: z.literal('PROJECT'), quota: quotaSchema('PROJECT', true) }),
  z.strictObject({ status: keyUsageStatus }),
]);

// Quota DTOs use decimal strings. Also retain exact JSON numeric lexemes if a gateway emits numbers.
const decimalFields = new Set(['effectiveRemaining', 'used', 'configuredLimit', 'hardLimit', 'remainingToStop', 'balance']);
function decimal(value, signed = false) {
  if (typeof value !== 'string' || value.length > 130) return undefined;
  const parts = /^(-?)(0|[1-9]\d*)(?:\.(\d+))?(?:[eE]([+-]?\d{1,2}))?(?![\s\S])/u.exec(value);
  if (!parts || (parts[1] && !signed)) return undefined;
  const fraction = parts[3] ?? '';
  let digits = (parts[2] + fraction).replace(/^0+(?=\d)/u, '');
  if (digits === '0') return '0';
  let scale = fraction.length - Number(parts[4] ?? 0);
  while (scale > 0 && digits.endsWith('0')) { digits = digits.slice(0, -1); scale--; }
  if (scale > 64 || digits.length - scale > 64) return undefined;
  if (scale <= 0) return parts[1] + digits + '0'.repeat(-scale);
  digits = digits.padStart(scale + 1, '0');
  return `${parts[1]}${digits.slice(0, -scale)}.${digits.slice(-scale)}`;
}

const record = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const nullableAmount = value => value === null ? null : decimal(value);

function projectBalance(value) {
  if (!record(value) || (value.fetchStatus !== 'OK' && value.fetchStatus !== 'FAILED')) return undefined;
  if (value.fetchStatus === 'OK') {
    const projected = tenantBalance.safeParse({
      fetchStatus: 'OK', currency: value.currency, balance: decimal(value.balance, true),
      alertLevel: value.alertLevel, asOf: value.asOf,
    });
    if (projected.success) return projected.data;
  }
  // Optional balance failure must never overwrite or invalidate the independently acquired quota.
  return { fetchStatus: 'FAILED', currency: null, balance: null, alertLevel: null, asOf: null };
}

function projectUsage(body) {
  if (!record(body) || !record(body.quota) || !Array.isArray(body.quota.layers) || body.quota.layers.length > 2) {
    return { status: 'invalid-response' };
  }
  const quota = body.quota;
  const layers = quota.layers.map(layer => {
    if (!record(layer)) return null;
    const cycle = resetCycle.safeParse(layer.resetCycle);
    return {
      type: layer.type, used: decimal(layer.used), configuredLimit: nullableAmount(layer.configuredLimit ?? null),
      hardLimit: nullableAmount(layer.hardLimit ?? null), remainingToStop: nullableAmount(layer.remainingToStop ?? null),
      status: layer.status, resetCycle: cycle.success ? cycle.data : null,
      periodStartedAt: layer.periodStartedAt ?? null, nextResetAt: layer.nextResetAt ?? null,
    };
  });
  const remaining = quota.status === 'UNLIMITED' && quota.effectiveRemaining === undefined ? null : quota.effectiveRemaining;
  const optionalBalance = body.keyType === 'PERSONAL' && projectBalance(body.tenantBalance);
  const parsed = keyUsageResult.safeParse({ status: 'verified', asOf: body.asOf, keyType: body.keyType, unit: body.unit,
    quota: { effectiveRemaining: nullableAmount(remaining), limitingLayers: quota.limitingLayers, status: quota.status, layers },
    ...(optionalBalance ? { tenantBalance: optionalBalance } : {}),
  });
  return parsed.success ? parsed.data : { status: 'invalid-response' };
}

const ignoreCancellationError = () => {};
function discard(body) {
  if (body) void body.cancel().catch(ignoreCancellationError);
}

async function readBody(response, signal) {
  if (!response.body || Number(response.headers.get('content-length')) > MAX_BYTES) {
    discard(response.body);
    throw Error('Invalid response body');
  }
  const reader = response.body.getReader();
  const cancel = () => { void reader.cancel().catch(ignoreCancellationError); };
  const decoder = new TextDecoder('utf-8', { fatal: true });
  let bytes = 0, text = '', complete = false;
  signal.addEventListener('abort', cancel, { once: true });
  try {
    for (;;) {
      const { done, value } = await reader.read();
      signal.throwIfAborted();
      if (done) { complete = true; break; }
      bytes += value.byteLength;
      if (bytes > MAX_BYTES) throw Error('Invalid response body');
      text += decoder.decode(value, { stream: true });
    }
    return JSON.parse(text + decoder.decode(), (key, value, context) =>
      typeof value === 'number' && decimalFields.has(key) ? context?.source : value);
  } finally {
    signal.removeEventListener('abort', cancel);
    if (!complete) cancel();
    reader.releaseLock();
  }
}

function httpFailure(status) {
  if (status === 401 || status === 403) return 'denied';
  if (status === 404 || status === 405 || status === 501) return 'unsupported';
  if (status === 409) return 'conflict';
  if (status === 429) return 'rate-limited';
  if (status === 408 || status === 504) return 'timeout';
  if (status >= 200 && status < 400) return 'invalid-response';
  return 'error';
}

async function requestUsage(key, signal, origin) {
  let response;
  try {
    response = await fetch(`${origin}${API_PATH}/v1/key/usage`, {
      method: 'GET', redirect: 'manual', credentials: 'omit', signal,
      headers: { Authorization: `Bearer ${key}` },
    });
  } catch { return { status: 'error' }; }

  try {
    if (signal.aborted || response.redirected || response.status !== 200) {
      discard(response.body);
      return { status: signal.aborted ? 'stale' : response.redirected ? 'invalid-response' : httpFailure(response.status) };
    }
    return projectUsage(await readBody(response, signal));
  } catch { return { status: 'invalid-response' }; }
}

export async function queryCurrentKeyUsage(key, signal, origin = OFFICIAL_ORIGIN) {
  if (signal?.aborted) return { status: 'stale' };
  if (typeof key !== 'string' || !/^ak-[A-Za-z0-9_-]{1,253}(?![\s\S])/u.test(key)) return { status: 'invalid-key' };

  const controller = new AbortController();
  let interrupt;
  const interrupted = new Promise(resolve => { interrupt = resolve; });
  function abort(status) {
    interrupt({ status });
    controller.abort();
  }
  const onAbort = () => abort('stale');
  signal?.addEventListener('abort', onAbort, { once: true });
  const timer = setTimeout(() => abort('timeout'), TIMEOUT_MS);
  // Race the entire exchange, including body reads; a slow stream cannot extend the deadline.
  try { return await Promise.race([requestUsage(key, controller.signal, origin), interrupted]); }
  finally {
    clearTimeout(timer);
    signal?.removeEventListener('abort', onAbort);
  }
}
