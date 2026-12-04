import { TYPERT_REMOTE } from './remote.js';

export const TYPERT = {
  package: '@local/agione-dsh',
  face: 'host',
  schemas: [],
  get invocations() { return TYPERT_REMOTE.descriptors; },
  model: {
    services: [{
      key: 'agione',
      exportName: 'AgioneService',
      description: 'AGIOne model setup and owner-only scoped quota reads.',
      summary: 'AGIOne account and quota reads without returning credentials.',
      tags: [],
      types: [
        { name: 'SiteConfig', declaration: 'export type SiteConfig = { status: "ready"; site: { origin: string; baseURL: string; modelKeyRef: string; routes: { chat: string; alternateChat: string; responses: string } } } | { status: "forbidden" | "invalid-site" | "stale" | "storage-error" | "busy" }' },
        { name: 'AccountSnapshot', declaration: 'export interface AccountSnapshot { identity: { status: string; displayName?: string }; directory: { status: string; models: { id: string; name?: string; contextWindow?: number; maxTokens?: number }[] } }' },
        { name: 'ModelProtocols', declaration: 'export interface ModelProtocols { status: string; models: { id: string; status: string; protocol?: "chat" | "responses" }[] }' },
        { name: 'PersonalCredits', declaration: 'export type PersonalCredits = { status: "verified"; remaining: string | null; used: string; limit: string | null; period?: string; checkedAt: string } | { status: "unconfigured" | "invalid-key" | "invalid-auth" | "denied" | "unsupported" | "empty" | "rate-limited" | "timeout" | "forbidden" | "busy" | "read-only" | "stale" | "storage-error" | "save-error" | "error" }' },
        { name: 'CurrentKeyUsage', declaration: 'export interface CurrentKeyUsage { selection: { provider: string; model: string } | null; usage: { status: string; asOf?: string; keyType?: "PERSONAL" | "PROJECT"; unit?: "CREDITS"; quota?: { effectiveRemaining: string | null; limitingLayers: string[]; status: string; layers: { type: string; used: string; configuredLimit: string | null; hardLimit: string | null; remainingToStop: string | null; status: string; resetCycle: string | null; periodStartedAt: string | null; nextResetAt: string | null }[] }; tenantBalance?: { fetchStatus: string; currency: string | null; balance: string | null; alertLevel: string | null; asOf: string | null } } }' },
        { name: 'CreditsCredential', declaration: 'export type CreditsCredential = { status: "configured" | "unconfigured"; writable: boolean } | { status: "forbidden" | "stale" | "storage-error" }' },
        { name: 'CreditsRemoval', declaration: 'export type CreditsRemoval = { status: "unconfigured" | "forbidden" | "busy" | "read-only" | "stale" | "storage-error" }' },
      ],
      members: [{
        kind: 'method', name: 'remoteSiteConfig', signature: '@Remote siteConfig(): Promise<SiteConfig>',
        summary: 'Read the saved AGIOne site; no account or network requests.',
      }, {
        kind: 'method', name: 'remoteSaveSiteConfig', signature: '@Remote saveSiteConfig(siteURL: string, signal: AbortSignal): Promise<SiteConfig>',
        summary: 'Explicitly save the nonsecret site URL; owner only, without any account or network request.',
      }, {
        kind: 'method',
        name: 'remoteAccountSnapshot',
        signature: '@Remote accountSnapshot(siteOrigin: string | undefined, signal: AbortSignal): Promise<AccountSnapshot>',
        summary: 'Read model candidates and a redacted identity using the owner’s stored key.',
      }, {
        kind: 'method',
        name: 'remoteModelProtocols',
        signature: '@Remote modelProtocols(ids: string[], useSystem: boolean, siteOrigin: string | undefined, signal: AbortSignal): Promise<ModelProtocols>',
        summary: 'Read first published protocol scoped to the owner’s Model Key.',
      }, {
        kind: 'method',
        name: 'remoteCurrentKeyUsage',
        signature: '@Remote currentKeyUsage(sessionId: string, signal: AbortSignal): Promise<CurrentKeyUsage>',
        summary: 'Read platform quota for the active session’s actual Model API Key, owner only.',
      }, {
        kind: 'method',
        name: 'remotePersonalCredits',
        signature: '@Remote personalCredits(siteOrigin: string | undefined, signal: AbortSignal): Promise<PersonalCredits>',
        summary: 'Owner-only signed personal Credits read.',
      }, {
        kind: 'method', name: 'remoteCreditsCredential', signature: '@Remote creditsCredential(siteOrigin?: string): Promise<CreditsCredential>',
        summary: 'Describe the stored System API pair without returning it.',
      }, {
        kind: 'method', name: 'remoteSaveCreditsCredential', signature: '@Remote saveCreditsCredential(ak: string, sk: string, siteOrigin: string | undefined, signal: AbortSignal): Promise<PersonalCredits>',
        summary: 'Verify and atomically save the System API pair for the local owner.',
      }, {
        kind: 'method', name: 'remoteRemoveCreditsCredential', signature: '@Remote removeCreditsCredential(siteOrigin?: string): Promise<CreditsRemoval>',
        summary: 'Remove only the stored System API pair.',
      }],
    }],
    events: [],
    objects: [],
  },
};

export default TYPERT;


