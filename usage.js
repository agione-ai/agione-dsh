/** Pure fold over committed DSH session events; no account, network, or secret access. */
export const projectionKey = 'local.agione.session-usage';
const providerIds = new Set(['agione', 'agione-responses', 'agione-chat', 'agione-pro', 'agionepro']);
const forAgione = provider => typeof provider === 'string' && (providerIds.has(provider) || /^agione-site-[0-9a-f]{32}-(?:chat|chat-alt|responses)$/u.test(provider));

/** Counters shared by the session total and every per-model row. */
function empty() {
  return {
    responses: 0, known: 0, unknown: 0, interrupted: 0,
    input: 0, output: 0, total: 0,
    cacheRead: 0, cacheWrite: 0, freshInput: 0, maxTotal: 0,
  };
}

export function init(_header, inheritedEventCount) {
  return {
    ownFrom: inheritedEventCount,
    lastSeen: -1,
    view: { ...empty(), latestInput: 0, contextWindow: 0, contextModel: '', models: [] },
  };
}

const count = value => Number.isSafeInteger(value) && value >= 0;

/** pi-ai splits cached tokens out of inputTokens; keep them so the cache share is visible. */
function normalize(usage) {
  if (!usage || !count(usage.inputTokens) || !count(usage.outputTokens)) return null;
  for (const field of ['cacheReadTokens', 'cacheWriteTokens', 'totalTokens']) {
    if (usage[field] !== undefined && !count(usage[field])) return null;
  }
  const cacheRead = usage.cacheReadTokens ?? 0;
  const cacheWrite = usage.cacheWriteTokens ?? 0;
  const freshInput = usage.inputTokens;
  const input = freshInput + cacheRead + cacheWrite;
  const output = usage.outputTokens;
  const sum = input + output;
  const total = usage.totalTokens ?? sum;
  if (!count(input) || !count(sum) || total === 0 || total !== sum) return null;
  return { input, output, total, cacheRead, cacheWrite, freshInput };
}

function add(bucket, usage, interrupted) {
  const result = { ...bucket };
  result.responses += 1;
  if (interrupted) result.interrupted += 1;
  if (usage === null) result.unknown += 1;
  else {
    result.known += 1;
    result.input += usage.input;
    result.output += usage.output;
    result.total += usage.total;
    result.cacheRead += usage.cacheRead;
    result.cacheWrite += usage.cacheWrite;
    result.freshInput += usage.freshInput;
    result.maxTotal = Math.max(result.maxTotal, usage.total);
  }
  return result;
}

export function applyEvent(state, event) {
  if (!count(event.seq) || event.seq < state.ownFrom || event.seq <= state.lastSeen) return state;

  // The route window is declared once per request; only AGIOne routes are in scope.
  if (event.type === 'request/context') {
    const data = event.data;
    if (!forAgione(data?.provider)) return state;
    const window = data.contextWindow;
    if (!Number.isSafeInteger(window) || window <= 0) return state;
    const model = typeof data.model === 'string' ? data.model : '';
    return { ...state, lastSeen: event.seq, view: { ...state.view, contextWindow: window, contextModel: model } };
  }

  if (event.type !== 'assistant/message') return state;
  const source = event.data?.message?.source;
  if (source?.kind !== 'model' || !forAgione(source.provider) || typeof source.model !== 'string' || source.model.length === 0) return state;
  const usage = normalize(event.data.usage);
  const interrupted = event.data.interrupted === true;
  const models = state.view.models.slice();
  const i = models.findIndex(row => row.model === source.model);
  const next = { ...add(models[i] ?? empty(), usage, interrupted), model: source.model };
  if (i === -1) models.push(next);
  else models[i] = next;
  return {
    ...state,
    lastSeen: event.seq,
    view: {
      ...add(state.view, usage, interrupted),
      latestInput: usage === null ? state.view.latestInput : usage.input,
      contextWindow: state.view.contextWindow,
      contextModel: state.view.contextModel,
      models,
    },
  };
}
