import { z } from 'zod';
import { createTypertRemoteInfo } from '@deepseek-ai/dsh-typert-protocol/remote-info';
import { keyUsageResult } from './key-usage.js';

const selectionToken = z.string().min(1).max(256).regex(/^[^\u0000-\u001f\u007f]+$/u);
const currentKeyUsage = z.strictObject({ selection: z.strictObject({ provider: selectionToken, model: selectionToken }).nullable(), usage: keyUsageResult });

const status = z.enum(['verified', 'empty', 'unconfigured', 'needs-login', 'forbidden', 'unpublished', 'stale', 'error']);
const model = z.strictObject({
  id: z.string().min(1).max(256),
  name: z.string().min(1).max(256).optional(),
  contextWindow: z.number().int().positive().optional(),
  maxInputTokens: z.number().int().positive().optional(),
  maxTokens: z.number().int().positive().optional(),
  capacityUnit: z.literal('published-k').optional(),
});
const result = z.strictObject({
  identity: z.strictObject({ status, displayName: z.string().min(1).max(256).optional() }),
  directory: z.strictObject({ status, models: z.array(model) }),
});

const amount = z.string().regex(/^(?:0|[1-9]\d{0,23})(?:\.\d{1,24})?$/u);
const creditFailures = ['unconfigured', 'invalid-key', 'invalid-auth', 'denied', 'unsupported', 'empty', 'rate-limited', 'timeout', 'forbidden', 'busy', 'read-only', 'storage-error', 'save-error', 'stale', 'error'];
const creditsFields = { status: z.literal('verified'), used: amount,
  period: z.string().regex(/^\d{4}-\d{2}-\d{2} ~ \d{4}-\d{2}-\d{2}$/u).optional(), checkedAt: z.iso.datetime() };
const credits = z.union([
  z.strictObject({ ...creditsFields, remaining: amount, limit: amount }),
  z.strictObject({ ...creditsFields, remaining: z.null(), limit: z.null() }),
  z.strictObject({ status: z.enum(creditFailures) }),
]);
const credentialInfo = z.union([
  z.strictObject({ status: z.enum(['configured', 'unconfigured']), writable: z.boolean() }),
  z.strictObject({ status: z.enum(['forbidden', 'stale', 'storage-error']) }),
]);
const removal = z.strictObject({ status: z.enum(['unconfigured', 'forbidden', 'busy', 'read-only', 'stale', 'storage-error']) });
const protocols = z.strictObject({ status: z.enum(['verified', 'systemUnconfigured', 'empty', 'unconfigured', 'needs-login', 'forbidden', 'unpublished', 'stale', 'error']), models: z.array(z.union([
  model.extend({ status: z.literal('verified'), protocol: z.enum(['chat', 'responses']) }),
  z.strictObject({ id: model.shape.id, status: z.enum(['protocolDenied', 'protocolUnknown', 'protocolUnsupported', 'protocolError']) }),
])).max(16) });
function keyInput(name, schema, method = 'saveCreditsCredential', optional = false) {
  const codec = { mode: 'strict', typeSymbol: `@local/agione-dsh#agione/${method}:${name}`, create: () => schema, get jsonSchema() { return z.toJSONSchema(schema); } };
  return { name, wire: name, source: 'json', optional, acceptsUndefined: optional, codec, strictCodec: codec };
}
const siteOrigin = method => keyInput('siteOrigin', z.string().min(1).max(512), method, true);
const siteMeta = z.strictObject({
  origin: z.string().min(1).max(512), baseURL: z.string().min(1).max(544), modelKeyRef: z.string().min(1).max(128),
  routes: z.strictObject({ chat: selectionToken, alternateChat: selectionToken, responses: selectionToken }),
});
const siteResult = z.union([
  z.strictObject({ status: z.literal('ready'), site: siteMeta }),
  z.strictObject({ status: z.enum(['forbidden', 'invalid-site', 'storage-error', 'busy', 'stale']) }),
]);
function safeMethod(name, implementation, description, schema, parameters = [], cancel = false) {
  return { service: 'agione', description, implementation, invocation: { kind: 'direct' }, parameters,
    ...(cancel ? { cancellation: { parameter: 'signal' } } : {}),
    result: { mode: 'strict', typeSymbol: `@local/agione-dsh#agione/${name}:result`, create: () => schema,
      description: 'Validated data or redacted status only; never returns credentials.', get jsonSchema() { return z.toJSONSchema(schema); } } };
}

export const TYPERT_REMOTE = createTypertRemoteInfo({
  package: '@local/agione-dsh',
  methods: {
    'agione/siteConfig': safeMethod('siteConfig', 'remoteSiteConfig', 'Read the saved AGIOne site without network requests.', siteResult),
    'agione/saveSiteConfig': safeMethod('saveSiteConfig', 'remoteSaveSiteConfig', 'Owner-only explicit save of a nonsecret site URL; no account request.', siteResult,
      [keyInput('siteURL', z.string().max(2048), 'saveSiteConfig')], true),
    'agione/accountSnapshot': {
      service: 'agione',
      description: 'Read AGIOne model candidates and a redacted account name with the current owner credential.',
      implementation: 'remoteAccountSnapshot',
      invocation: { kind: 'direct' },
      parameters: [siteOrigin('accountSnapshot')],
      cancellation: { parameter: 'signal' },
      result: {
        mode: 'strict',
        typeSymbol: '@local/agione-dsh#agione/accountSnapshot:result',
        create: () => result,
        description: 'No credential, raw account payload, Credits or billing data.',
        get jsonSchema() { return z.toJSONSchema(result); },
      },
    },
    'agione/modelProtocols': safeMethod('modelProtocols', 'remoteModelProtocols', 'Resolve first published chat protocol for selected authorized AGIOne models.', protocols,
      [keyInput('ids', z.array(model.shape.id).min(1).max(16), 'modelProtocols'), keyInput('useSystem', z.boolean(), 'modelProtocols'), siteOrigin('modelProtocols')], true),
    'agione/currentKeyUsage': safeMethod('currentKeyUsage', 'remoteCurrentKeyUsage', 'Owner-only lookup for the active session’s actual AGIOne Model API Key.', currentKeyUsage,
      [keyInput('sessionId', z.string().min(1).max(128).regex(/^[A-Za-z0-9_-]+$/u), 'currentKeyUsage')], true),
    'agione/personalCredits': safeMethod('personalCredits', 'remotePersonalCredits', 'Read the owner’s personal Credits using the saved System API pair.', credits, [siteOrigin('personalCredits')], true),
    'agione/creditsCredential': safeMethod('creditsCredential', 'remoteCreditsCredential', 'Read whether the owner’s System API pair is configured; no credential values.', credentialInfo, [siteOrigin('creditsCredential')]),
    'agione/saveCreditsCredential': safeMethod('saveCreditsCredential', 'remoteSaveCreditsCredential', 'Owner-only verification and atomic save of a System API pair.', credits,
      [keyInput('ak', z.string().min(1).max(128)), keyInput('sk', z.string().min(1).max(128)), siteOrigin('saveCreditsCredential')], true),
    'agione/removeCreditsCredential': safeMethod('removeCreditsCredential', 'remoteRemoveCreditsCredential', 'Remove the owner’s System API pair from the credential store.', removal, [siteOrigin('removeCreditsCredential')]),
  },
}, z);
