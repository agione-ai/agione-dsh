import { createHmac } from 'node:crypto';

import { OFFICIAL_ORIGIN } from './site.js';

const squarePath = '/hyperone/xapi/v2/models/square/';
const bytesLimit = 1024 * 1024;
const known = new Map([['openai/chat_completions', 'chat'], ['openai/responses', 'responses']]);
export const protocolBatchLimit = 16;
const isId = id => typeof id === 'string' && id.length <= 256 && /^[A-Za-z0-9_.:-]+(?:\/[A-Za-z0-9_.:-]+)*$/u.test(id);
const rootId = id => typeof id === 'string' && /^\d{1,24}$/u.test(id);

async function get(path, params, signal, pair, origin) {
  const query = new URLSearchParams(params);
  const url = new URL(path, `${origin}${squarePath}`);
  url.search = query.toString();
  const headers = { Accept: 'application/json' };
  if (pair) {
    const time = String(Date.now());
    // The gateway signs decoded query values sorted by parameter name (one id here).
    const content = [...query].map(([key, value]) => `${key}=${value}`).join('');
    const sign = createHmac('sha256', pair.sk).update('GET' + content + time + pair.ak + pair.sk).digest('hex');
    Object.assign(headers, { 'x-request-verify-type': 'HmacSHA256', 'x-request-access-key': pair.ak, 'x-request-timestamp': time, 'x-request-sign': sign });
  }
  try {
    signal?.throwIfAborted();
    const response = await fetch(url, { method: 'GET', redirect: 'error', credentials: 'omit', headers, signal });
    if (response.redirected || !response.ok || !response.body || Number(response.headers.get('content-length')) > bytesLimit) {
      await response.body?.cancel().catch(() => {});
      return { status: [401, 403].includes(response.status) ? 'protocolDenied' : response.status === 404 ? 'protocolUnknown' : 'protocolError' };
    }
    const reader = response.body.getReader();
    const decoder = new TextDecoder('utf-8', { fatal: true });
    let length = 0, text = '';
    try {
      for (;;) {
        const { done, value } = await reader.read();
        signal?.throwIfAborted();
        if (done) break;
        length += value.byteLength;
        if (length > bytesLimit) return { status: 'protocolError' };
        text += decoder.decode(value, { stream: true });
      }
      const body = JSON.parse(text + decoder.decode());
      if (body?.status === 200) return { status: 'verified', result: body.result };
      if ([401, 403].includes(body?.status)) return { status: 'protocolDenied' };
      return { status: body?.status === 404 ? 'protocolUnknown' : 'protocolError' };
    } finally { await reader.cancel().catch(() => {}); }
  } catch { return { status: 'protocolError' }; }
}

async function firstProtocol(exact, queryId, signal, pair, origin) {
  const answer = await get('model-protocol', { id: queryId }, signal, pair, origin);
  if (answer.status !== 'verified') return { id: exact, status: answer.status };
  const row = answer.result;
  if (row?.platformModelId !== exact || !Array.isArray(row.protocols) || !row.protocols.length) return { id: exact, status: 'protocolUnknown' };
  // Never skip the first entry even when a later protocol is supported.
  const first = row.protocols[0]?.protocolId;
  if (typeof first !== 'string' || !first) return { id: exact, status: 'protocolUnknown' };
  const protocol = row.isAsync === 1 ? undefined : known.get(first);
  return protocol ? { id: exact, status: 'verified', protocol } : { id: exact, status: 'protocolUnsupported' };
}

/** All ids have already been intersected with this Model Key's current endpoint. */
export async function resolveProtocols(ids, pair, signal, origin = OFFICIAL_ORIGIN) {
  if (ids.length < 1 || ids.length > protocolBatchLimit) return [];
  if (pair) {
    const rows = [];
    // Bounded, sequential requests; stop on a credential rejection or service failure.
    for (const id of ids) {
      const row = isId(id) && !/^\d+$/u.test(id) ? await firstProtocol(id, id, signal, pair, origin) : { id, status: 'protocolUnknown' };
      rows.push(row);
      if (['protocolDenied', 'protocolError'].includes(row.status)) break;
    }
    return rows;
  }
  const catalog = await get('list', {}, signal, undefined, origin);
  if (!Array.isArray(catalog.result)) return ids.map(id => ({ id, status: catalog.status === 'verified' ? 'protocolUnknown' : catalog.status }));
  const byFamily = new Map();
  const perId = new Map();
  for (const id of ids) {
    if (!isId(id)) continue;
    // UID only narrows which public lists to consult. It never supplies a protocol.
    const families = catalog.result.filter(row => rootId(row?.id) && isId(row.metaModelUid) && (row.metaModelUid === id || id.startsWith(row.metaModelUid + '/')));
    if (families.length !== 1) continue;
    const family = families[0].id;
    if (!byFamily.has(family)) byFamily.set(family, await get('model-list', { metaModelId: family }, signal, undefined, origin));
    const answer = byFamily.get(family);
    if (answer.status !== 'verified' || !Array.isArray(answer.result)) {
      perId.set(id, { id, status: answer.status === 'verified' ? 'protocolError' : answer.status });
      continue;
    }
    const exact = answer.result.filter(row => row?.platformModelId === id && rootId(row.modelsId) && row.isPublic === 1 && row.publicAccessMode === 0 && row.accessRestricted === false);
    if (exact.length === 1) perId.set(id, await firstProtocol(id, exact[0].modelsId, signal, undefined, origin));
  }
  return ids.map(id => perId.get(id) ?? { id, status: 'protocolUnknown' });
}
