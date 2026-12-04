import { z } from 'zod';
import { applyEvent, init, projectionKey } from './usage.js';
import { AgioneService } from './service.js';

export const inject = ['sessionProjections'];

const count = z.number().int().nonnegative();
const counters = {
  responses: count, known: count, unknown: count, interrupted: count,
  input: count, output: count, total: count,
  cacheRead: count, cacheWrite: count, freshInput: count, maxTotal: count,
};
const viewSchema = z.object({
  ...counters,
  latestInput: count,
  contextWindow: count,
  contextModel: z.string(),
  models: z.array(z.object({ ...counters, model: z.string().min(1) }).strict()),
}).strict();
const stateSchema = z.object({ ownFrom: count, lastSeen: z.number().int().min(-1), view: viewSchema }).strict();

export const definition = {
  key: projectionKey,
  stateVersion: 6,
  stateSchema,
  init,
  apply: applyEvent,
  wire: { summary: false, viewSchema, view: state => state.view },
};

export async function apply(ctx) {
  // The registry owns both resources on the calling fiber.
  await ctx.sessionProjections.register(definition);
  ctx.plugin(AgioneService);
}
