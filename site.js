import { createHash } from 'node:crypto';
import { z } from 'zod';

export const OFFICIAL_ORIGIN = 'https://agione.pro';
export const API_PATH = '/hyperone/xapi/api';
const NO_PATH = new Set(['', '/', API_PATH, `${API_PATH}/`, `${API_PATH}/v1`, `${API_PATH}/v1/`]);

// Validate raw grammar first: URL canonicalization can hide dot paths, empty
// query/hash, userinfo and backslash coercion.
export function normalizeSiteOrigin(value) {
  if (typeof value !== 'string' || value.length > 512 || /[\u0000-\u001f\u007f?#@%\\]/u.test(value) || /\s/u.test(value.trim())) return undefined;
  const raw = /^https:\/\/([^/]+)(.*)$/iu.exec(value.trim());
  if (!raw || !NO_PATH.has(raw[2]) || raw[1].endsWith(':')) return undefined;
  try {
    const url = new URL(value.trim());
    if (!url.hostname || url.hostname.endsWith('.') || url.origin.length > 512) return undefined;
    return url.origin;
  } catch { return undefined; }
}

const officialRoutes = Object.freeze({ chat: 'agione', alternateChat: 'agione-chat', responses: 'agione-responses' });
const originHash = origin => createHash('sha256').update(origin).digest('hex').slice(0, 32);
export const isCustomModelRef = value => /^AGIONE_MODEL_KEY_SITE_[A-F0-9]{32}$/u.test(value);
export function siteForOrigin(origin) {
  const baseURL = `${origin}${API_PATH}/v1`;
  if (origin === OFFICIAL_ORIGIN) return { origin, baseURL, modelKeyRef: 'AGIONE_MODEL_KEY', routes: officialRoutes };
  const hash = originHash(origin);
  const prefix = `agione-site-${hash}`;
  return { origin, baseURL, modelKeyRef: `AGIONE_MODEL_KEY_SITE_${hash.toUpperCase()}`,
    routes: { chat: `${prefix}-chat`, alternateChat: `${prefix}-chat-alt`, responses: `${prefix}-responses` } };
}

export function systemRecordForSite(site, officialRecord) {
  return site.origin === OFFICIAL_ORIGIN ? officialRecord : `agione-dsh/system-api-site-${originHash(site.origin)}`;
}

export const SITE_SPEC = {
  name: 'agione_site_settings', version: 1, layout: 'single', tables: {},
  global: {
    schema: z.strictObject({ origin: z.string().refine(origin => normalizeSiteOrigin(origin) === origin) }),
    initial: { origin: OFFICIAL_ORIGIN },
  },
};

// Lazy open: activation does not write anything; never hide a corrupt persisted
// site behind the official default. Without this optional facility, saves fail.
export async function getSiteDomain(self) {
  if (self.siteLifecycle?.signal.aborted) throw Error('Site service closed');
  if (self.siteDomain) return self.siteDomain;
  const storage = self.ctx.get?.('storageDomain');
  if (!storage) return undefined;
  const pending = storage.open(SITE_SPEC);
  self.siteDomain = pending;
  try { return await pending; }
  catch (error) {
    if (self.siteDomain === pending) self.siteDomain = undefined;
    throw error;
  }
}

export async function currentSite(self) {
  const domain = await getSiteDomain(self);
  if (self.siteLifecycle?.signal.aborted) throw Error('Site service closed');
  return siteForOrigin(domain?.global.get().origin ?? OFFICIAL_ORIGIN);
}

export function withSiteSignals(self, ...signals) {
  const active = [...signals, self.siteSwitch?.signal, self.siteLifecycle?.signal].filter(Boolean);
  return active.length ? AbortSignal.any(active) : undefined;
}

export function siteCallArgs(expectedOrigin, signal) {
  // Backwards compatibility for direct Host callers passing signal first.
  return expectedOrigin instanceof AbortSignal ? { signal: expectedOrigin, expectedOrigin: undefined } : { expectedOrigin, signal };
}

export async function beginSiteCall(self, expectedOrigin, signal) {
  const combined = withSiteSignals(self, signal);
  if (self.siteBusy || combined?.aborted) return undefined;
  const site = await currentSite(self);
  if (self.siteBusy || combined?.aborted || site.origin !== (expectedOrigin ?? OFFICIAL_ORIGIN)) return undefined;
  return { site, signal: combined };
}

export function isSiteCallCurrent(self, call) {
  return !self.siteBusy && !call.signal?.aborted;
}
