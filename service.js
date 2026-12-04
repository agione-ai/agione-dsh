import { TypertRemoteService } from '@deepseek-ai/dsh-typert-protocol';
import { CREDITS_RECORD, queryPersonalCredits, validSystemPair } from './credits.js';
import { protocolBatchLimit, resolveProtocols } from './protocols.js';
import { isAgioneKeyUsageBaseURL, queryCurrentKeyUsage } from './key-usage.js';

import { OFFICIAL_ORIGIN, normalizeSiteOrigin, siteForOrigin, systemRecordForSite, isCustomModelRef,
  currentSite, getSiteDomain, withSiteSignals, siteCallArgs, beginSiteCall, isSiteCallCurrent } from './site.js';

const IDENTITY = '/hyperone/admin/user/info';
const RESPONSE_LIMIT = 1024 * 1024;
const REMOTE_METHODS = '@deepseek-ai/dsh-typert-protocol/remote-methods';

async function readJson(response) {
  if (!response.body || Number(response.headers.get('content-length')) > RESPONSE_LIMIT) {
    await response.body?.cancel();
    return undefined;
  }
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let bytes = 0;
  let text = '';
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) return JSON.parse(text + decoder.decode());
      bytes += value.byteLength;
      if (bytes > RESPONSE_LIMIT) return undefined;
      text += decoder.decode(value, { stream: true });
    }
  } finally { await reader.cancel().catch(() => {}); }
}

async function get(url, key, signal) {
  try {
    signal.throwIfAborted();
    const response = await fetch(url, {
      redirect: 'error', credentials: 'omit', signal,
      headers: { Accept: 'application/json', Authorization: `Bearer ${key}` },
    });
    if (response.redirected || !response.ok) {
      await response.body?.cancel().catch(() => {});
      return { status: response.redirected ? 'error' : response.status === 401 ? 'needs-login' : response.status === 403 ? 'forbidden' : response.status === 404 ? 'unpublished' : 'error' };
    }
    try { return { status: 'verified', body: await readJson(response) }; }
    catch { return { status: signal.aborted ? 'error' : 'unpublished' }; }
  } catch { return { status: 'error' }; }
}

const label = (value, max = 256) => typeof value === 'string' && value.trim() && value.length <= max && !/[\u0000-\u001f\u007f]/u.test(value) ? value.trim() : undefined;
const capacity = (...values) => values.find(value => Number.isSafeInteger(value) && value > 0);
// The AGIOne publication UI stores decimal K; the discovery mapper can return
// the stored numbers unchanged. Only normalize signatures observed on agione.pro.
// A different revision, already-tokenized response, or unrelated model is untouched.
const legacyKLimits = new Map([
  ['openai/gpt-6.2-sol/e3cad', [1050, 922, 128]],
  ['deepseek/deepseek-v4.1-flash-1017/b7fc1', [1000, 664, 384]],
]);
function directoryLimits(row, id, site) {
  const contextWindow = capacity(row.context_length, row.top_provider?.context_length, row.context_window, row.contextWindow);
  const maxInputTokens = capacity(row.max_input_tokens);
  const maxTokens = capacity(row.top_provider?.max_completion_tokens, row.max_output_tokens, row.max_tokens, row.maxTokens);
  const signature = site.origin === OFFICIAL_ORIGIN && legacyKLimits.get(id);
  if (signature && [row.context_length, row.max_input_tokens, row.top_provider?.max_completion_tokens]
    .every((value, index) => value === signature[index]) && row.top_provider.context_length === signature[0] &&
    [row.context_window, row.contextWindow, row.max_output_tokens, row.max_tokens, row.maxTokens].every(value => value == null)) {
    return { contextWindow: contextWindow * 1000, maxInputTokens: maxInputTokens * 1000, maxTokens: maxTokens * 1000, capacityUnit: 'published-k' };
  }
  return { ...(contextWindow ? { contextWindow } : {}), ...(maxInputTokens ? { maxInputTokens } : {}), ...(maxTokens ? { maxTokens } : {}) };
}

function identityFrom({ status, body }, key) {
  if (status !== 'verified') return { status };
  const user = body?.result?.sysUser;
  const displayName = [user?.name, user?.username].map(value => label(value)).find(value => value && !value.includes(key));
  return displayName ? { status, displayName } : { status: 'unpublished' };
}

function directoryFrom({ status, body }, key, site) {
  if (status !== 'verified') return { status, models: [] };
  if (!Array.isArray(body?.data)) return { status: 'unpublished', models: [] };
  const models = new Map();
  for (const row of body.data) {
    const id = label(row?.id);
    if (!id || id.includes(key) || models.has(id)) continue;
    const name = label(row.name) ?? label(row.display_name);
    models.set(id, { id, ...(name && !name.includes(key) ? { name } : {}), ...directoryLimits(row, id, site) });
  }
  return { status: models.size ? 'verified' : 'empty', models: [...models.values()] };
}

const unavailable = status => ({ identity: { status }, directory: { status, models: [] } });

const emptyKeyUsage = status => ({ selection: null, usage: { status } });
const routeToken = value => typeof value === 'string' && value.length > 0 && value.length <= 256 && !/[\u0000-\u001f\u007f]/u.test(value);
function activeKeyRoute(ctx, sessionId, customSite) {
  const agent = ctx.get('agents')?.get(sessionId);
  const selection = agent?.model.current();
  if (!routeToken(selection?.provider) || !routeToken(selection?.model)) return { status: 'no-current-model' };
  const { provider, model } = selection;
  const llm = ctx.get('llm');
  const entries = llm?.listConfigurableProviders().filter(row => row.provider === provider) ?? [];
  if (entries.length !== 1 || !llm.listProviders().some(row => row.id === provider)) return { status: 'unsupported-route' };
  const { settingsNs: ns, settingsPath, error } = entries[0];
  if (error || ns !== 'llm-pi-ai' || settingsPath?.length !== 2 || settingsPath[0] !== 'providers' || settingsPath[1] !== provider) return { status: 'unsupported-route' };
  const doc = ctx.get('settings')?.describe({ redactSecrets: true }).find(row => row.ns === ns);
  const providers = doc?.value?.providers;
  const route = providers && Object.hasOwn(providers, provider) && providers[provider];
  // Require a known exact route and the actual selected model. Never forward
  // a configured header, legacy official ref, or another site's scoped ref.
  const origin = isAgioneKeyUsageBaseURL(route?.baseURL) ? OFFICIAL_ORIGIN
    : customSite && isAgioneKeyUsageBaseURL(route?.baseURL, customSite.origin) ? customSite.origin : undefined;
  if (!origin || !['openai-completions', 'openai-responses'].includes(route.api) ||
      !Array.isArray(route.models) || !route.models.some(row => row?.id === model) ||
      (route.headers != null && (typeof route.headers !== 'object' || Object.keys(route.headers).length > 0)) ||
      doc.secrets?.some(entry => entry.set && entry.path.slice(0, 3).join('\0') === ['providers', provider, 'headers'].join('\0'))) {
    return { status: 'unsupported-route' };
  }
  const ref = route.apiKeyEnv;
  if (ref === undefined || ref === '') return { status: 'unconfigured' };
  if (typeof ref !== 'string' || !/^[A-Za-z_][A-Za-z0-9_]{0,127}$/u.test(ref)) return { status: 'invalid-key' };
  if (origin === OFFICIAL_ORIGIN ? isCustomModelRef(ref) : ref !== customSite.modelKeyRef) return { status: 'unsupported-route' };
  return { status: 'ready', agent, provider, model, ns, revision: doc.revision, ref, baseURL: route.baseURL, origin };
}
const sameKeyRoute = (a, b) => a.status === 'ready' && b.status === 'ready' &&
  ['agent', 'provider', 'model', 'ns', 'revision', 'ref', 'baseURL', 'origin'].every(field => a[field] === b[field]);

export class AgioneService extends TypertRemoteService {
  static inject = ['credentials'];

  constructor(ctx) {
    super(ctx, 'agione');
    this.siteLifecycle = new AbortController();
    this.siteSwitch = new AbortController();
    this.ctx.effect(() => async () => {
      this.siteLifecycle.abort();
      await this.siteDomain?.then(domain => domain.close(), () => {});
    });
    this.ctx.on('settings/document-updated', ns => {
      const active = this.keyUsageFlight;
      if (active?.route.ns === ns) active.controller.abort();
    });
    this.ctx.on('credentials/reference-updated', ref => {
      const active = this.keyUsageFlight;
      if (active?.route.ref === ref) active.controller.abort();
    });
    this.ctx.on('session/event', (session, event) => {
      const active = this.keyUsageFlight;
      if (active?.route.agent && active.sessionId === session.id && (event.type === 'model/selection' || event.type === 'request/header')) {
        const current = active.route.agent.model.current();
        if (event.type === 'model/selection' || current?.provider !== active.route.provider || current?.model !== active.route.model) active.controller.abort();
      }
    });
  }

  async remoteSiteConfig() {
    if (!this.isOwner()) return { status: 'forbidden' };
    if (this.siteBusy) return { status: 'busy' };
    const switchSignal = this.siteSwitch?.signal;
    try {
      const site = await currentSite(this);
      if (this.siteBusy) return { status: 'busy' };
      return switchSignal?.aborted ? { status: 'stale' } : { status: 'ready', site };
    } catch { return { status: 'storage-error' }; }
  }

  async remoteSaveSiteConfig(siteURL, signal) {
    if (!this.isOwner()) return { status: 'forbidden' };
    const origin = normalizeSiteOrigin(siteURL);
    if (!origin) return { status: 'invalid-site' };
    if (this.siteBusy || this.siteCredentialWrite) return { status: 'busy' };
    const combined = withSiteSignals(this, signal);
    if (combined?.aborted) return { status: 'stale' };
    this.siteBusy = true;
    try {
      const domain = await getSiteDomain(this);
      if (!domain) return { status: 'storage-error' };
      if (combined?.aborted) return { status: 'stale' };
      if (domain.global.get().origin !== origin) {
        this.siteSwitch?.abort();
        this.siteSwitch = new AbortController();
        // A validated explicit save becomes durable once storage accepts it.
        // Cancellation before the commit call prevents the write; do not try
        // to roll back an acknowledged commit on client disconnect.
        await domain.global.set({ origin });
      }
      return { status: 'ready', site: siteForOrigin(origin) };
    } catch { return { status: 'storage-error' }; }
    finally { this.siteBusy = false; }
  }

  async remoteCurrentKeyUsage(sessionId, signal) {
    if (!this.isOwner()) return emptyKeyUsage('forbidden');
    if (signal?.aborted) return emptyKeyUsage('stale');
    if (this.keyUsageFlight) return emptyKeyUsage('busy');
    try {
      let route = activeKeyRoute(this.ctx, sessionId);
      if (route.status !== 'ready' && route.status !== 'unsupported-route') return emptyKeyUsage(route.status);
      const controller = new AbortController();
      this.keyUsageFlight = { controller, route, sessionId };
      let customSite;
      let combined = AbortSignal.any([signal, controller.signal, this.siteLifecycle?.signal].filter(Boolean));
      if (route.status === 'unsupported-route') {
        if (this.siteBusy) return emptyKeyUsage('stale');
        combined = withSiteSignals(this, combined);
        customSite = await currentSite(this);
        if (this.siteBusy || combined.aborted) return emptyKeyUsage('stale');
        route = activeKeyRoute(this.ctx, sessionId, customSite);
        if (route.status !== 'ready') return emptyKeyUsage(route.status);
        this.keyUsageFlight.route = route;
      }
      const isCurrent = () => !combined.aborted && sameKeyRoute(route, activeKeyRoute(this.ctx, sessionId, customSite));
      const store = this.ctx.credentials;
      const key = (await store.resolve(route.ref))?.value;
      if (!isCurrent()) return emptyKeyUsage('stale');
      if (!key) return emptyKeyUsage('unconfigured');
      const usage = await queryCurrentKeyUsage(key, combined, route.origin);
      if (!isCurrent()) return emptyKeyUsage('stale');
      if (usage.status !== 'verified') return emptyKeyUsage(usage.status);
      // Recheck the exact credential even if its source emits no notification.
      if ((await store.resolve(route.ref))?.value !== key || !isCurrent()) return emptyKeyUsage('stale');
      return { selection: { provider: route.provider, model: route.model }, usage };
    } catch { return emptyKeyUsage('error'); }
    finally { this.keyUsageFlight = undefined; }
  }

  async remoteAccountSnapshot(expectedOrigin, signal) {
    if (this.ctx.invocation?.peer.principal.kind !== 'owner') return unavailable('forbidden');
    try {
      const args = siteCallArgs(expectedOrigin, signal);
      const call = await beginSiteCall(this, args.expectedOrigin, args.signal);
      if (!call) return unavailable('stale');
      const { site } = call;
      const store = this.ctx.credentials;
      const key = (await store.resolve(site.modelKeyRef))?.value?.trim();
      if (!isSiteCallCurrent(this, call)) return unavailable('stale');
      if (!key) return unavailable('unconfigured');
      const combined = AbortSignal.any([AbortSignal.timeout(10_000), call.signal].filter(Boolean));
      const [directory, identity] = await Promise.all([
        get(`${site.baseURL}/models`, key, combined), get(`${site.origin}${IDENTITY}`, key, combined),
      ]);
      if (!isSiteCallCurrent(this, call)) return unavailable('stale');
      if (site.origin !== OFFICIAL_ORIGIN && (await store.resolve(site.modelKeyRef))?.value?.trim() !== key) return unavailable('stale');
      if (!isSiteCallCurrent(this, call)) return unavailable('stale');
      return { identity: identityFrom(identity, key), directory: directoryFrom(directory, key, site) };
    } catch { return unavailable('error'); }
  }

  async remoteModelProtocols(ids, useSystem, expectedOrigin, signal) {
    const unavailableProtocols = status => ({ status, models: [] });
    if (this.ctx.invocation?.peer.principal.kind !== 'owner') return unavailableProtocols('forbidden');
    if (!Array.isArray(ids) || !ids.length || ids.length > protocolBatchLimit || this.protocolsBusy) return unavailableProtocols('error');
    this.protocolsBusy = true;
    try {
      const args = siteCallArgs(expectedOrigin, signal);
      const call = await beginSiteCall(this, args.expectedOrigin, args.signal);
      if (!call) return unavailableProtocols('stale');
      const { site } = call;
      const store = this.ctx.credentials;
      const key = (await store.resolve(site.modelKeyRef))?.value?.trim();
      if (!isSiteCallCurrent(this, call)) return unavailableProtocols('stale');
      if (!key) return unavailableProtocols('unconfigured');
      const combined = AbortSignal.any([AbortSignal.timeout(15_000), call.signal].filter(Boolean));
      const directory = directoryFrom(await get(`${site.baseURL}/models`, key, combined), key, site);
      if (!isSiteCallCurrent(this, call)) return unavailableProtocols('stale');
      if (directory.status !== 'verified') return directory;
      const authorized = new Map(directory.models.map(model => [model.id, model]));
      const requested = [...new Set(ids)];
      if (requested.some(id => !authorized.has(id))) return unavailableProtocols('forbidden');
      let pair;
      if (useSystem === true) {
        const record = await store.readRecord(systemRecordForSite(site, CREDITS_RECORD));
        pair = record?.kind === 'grant' ? record.payload : undefined;
        if (!isSiteCallCurrent(this, call)) return unavailableProtocols('stale');
        if (!validSystemPair(pair)) return unavailableProtocols('systemUnconfigured');
      }
      const models = await resolveProtocols(requested, pair, combined, site.origin);
      if (!isSiteCallCurrent(this, call)) return unavailableProtocols('stale');
      if (site.origin !== OFFICIAL_ORIGIN && (await store.resolve(site.modelKeyRef))?.value?.trim() !== key) return unavailableProtocols('stale');
      if (!isSiteCallCurrent(this, call)) return unavailableProtocols('stale');
      return { status: 'verified', models: models.map(row => row.status === 'verified'
        ? { ...authorized.get(row.id), ...row } : row) };
    } catch { return unavailableProtocols('error'); }
    finally { this.protocolsBusy = false; }
  }

  async remoteCreditsCredential(expectedOrigin) {
    if (!this.isOwner()) return { status: 'forbidden' };
    try {
      const call = await beginSiteCall(this, expectedOrigin);
      if (!call) return { status: 'stale' };
      const { configured, writable } = await this.ctx.credentials.describeRecord(systemRecordForSite(call.site, CREDITS_RECORD));
      return isSiteCallCurrent(this, call) ? { status: configured ? 'configured' : 'unconfigured', writable } : { status: 'stale' };
    } catch { return { status: 'storage-error' }; }
  }

  async remotePersonalCredits(expectedOrigin, signal) {
    return this.withCredits(async () => {
      const args = siteCallArgs(expectedOrigin, signal);
      const call = await beginSiteCall(this, args.expectedOrigin, args.signal);
      if (!call) return { status: 'stale' };
      const record = await this.ctx.credentials.readRecord(systemRecordForSite(call.site, CREDITS_RECORD));
      if (!isSiteCallCurrent(this, call)) return { status: 'stale' };
      if (!record) return { status: 'unconfigured' };
      if (record.kind !== 'grant' || !validSystemPair(record.payload)) return { status: 'invalid-key' };
      const result = await queryPersonalCredits(record.payload, call.signal, undefined, call.site.origin);
      return isSiteCallCurrent(this, call) ? result : { status: 'stale' };
    });
  }

  async remoteSaveCreditsCredential(ak, sk, expectedOrigin, signal) {
    return this.withCredits(async () => {
      const pair = { ak, sk };
      if (!validSystemPair(pair)) return { status: 'invalid-key' };
      const args = siteCallArgs(expectedOrigin, signal);
      const call = await beginSiteCall(this, args.expectedOrigin, args.signal);
      if (!call) return { status: 'stale' };
      const store = this.ctx.credentials;
      const record = systemRecordForSite(call.site, CREDITS_RECORD);
      if (!(await store.describeRecord(record)).writable) return { status: 'read-only' };
      if (!isSiteCallCurrent(this, call)) return { status: 'stale' };
      const result = await queryPersonalCredits(pair, call.signal, undefined, call.site.origin);
      if (!isSiteCallCurrent(this, call)) return { status: 'stale' };
      if (result.status !== 'verified') return result;
      // Block a concurrent site switch during the durable credential commit.
      this.siteCredentialWrite = true;
      try {
        const saved = await store.modifyRecord(record, async () =>
          isSiteCallCurrent(this, call) ? { kind: 'grant', payload: pair } : undefined);
        if (!isSiteCallCurrent(this, call)) return { status: 'stale' };
        if (saved?.kind !== 'grant' || saved.payload?.ak !== ak || saved.payload?.sk !== sk) return { status: 'save-error' };
      } catch { return { status: 'save-error' }; }
      finally { this.siteCredentialWrite = false; }
      return result;
    });
  }

  async remoteRemoveCreditsCredential(expectedOrigin) {
    return this.withCredits(async () => {
      const call = await beginSiteCall(this, expectedOrigin);
      if (!call) return { status: 'stale' };
      const record = systemRecordForSite(call.site, CREDITS_RECORD);
      if (!(await this.ctx.credentials.describeRecord(record)).writable) return { status: 'read-only' };
      if (!isSiteCallCurrent(this, call)) return { status: 'stale' };
      this.siteCredentialWrite = true;
      try { await this.ctx.credentials.deleteRecord(record); }
      finally { this.siteCredentialWrite = false; }
      return { status: 'unconfigured' };
    });
  }

  isOwner() { return this.ctx.invocation?.peer.principal.kind === 'owner'; }

  async withCredits(operation) {
    if (!this.isOwner()) return { status: 'forbidden' };
    if (this.creditsBusy) return { status: 'busy' };
    this.creditsBusy = true;
    try { return await operation(); }
    catch { return { status: 'storage-error' }; }
    finally { this.creditsBusy = false; }
  }
}

// Exact RC.5 decorator marker shape; the strict codecs live in the Host artifact.
Object.defineProperty(AgioneService.prototype, REMOTE_METHODS, {
  value: Object.freeze({
    version: 1,
    methods: Object.freeze([
      { method: 'remoteSiteConfig', exportName: 'siteConfig', invocation: Object.freeze({ kind: 'direct' }) },
      { method: 'remoteSaveSiteConfig', exportName: 'saveSiteConfig', invocation: Object.freeze({ kind: 'direct' }) },
      { method: 'remoteAccountSnapshot', exportName: 'accountSnapshot', invocation: Object.freeze({ kind: 'direct' }) },
      { method: 'remoteModelProtocols', exportName: 'modelProtocols', invocation: Object.freeze({ kind: 'direct' }) },
      { method: 'remoteCurrentKeyUsage', exportName: 'currentKeyUsage', invocation: Object.freeze({ kind: 'direct' }) },
      { method: 'remotePersonalCredits', exportName: 'personalCredits', invocation: Object.freeze({ kind: 'direct' }) },
      { method: 'remoteCreditsCredential', exportName: 'creditsCredential', invocation: Object.freeze({ kind: 'direct' }) },
      { method: 'remoteSaveCreditsCredential', exportName: 'saveCreditsCredential', invocation: Object.freeze({ kind: 'direct' }) },
      { method: 'remoteRemoveCreditsCredential', exportName: 'removeCreditsCredential', invocation: Object.freeze({ kind: 'direct' }) },
    ]),
  }),
});
