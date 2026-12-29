import { z } from 'zod';

// Same wire shapes as `schemas.ts`; kept local so the contract modules do not
// import each other.
const addressSchema = z.string().regex(/^0x[0-9a-fA-F]{40}$/);
const tokenIdSchema = z.string().regex(/^\d+$/);

const reviewerLabelSchema = z.enum(['rubber-stamp', 'single-agent', 'bulk', 'mass', 'harsh']);

const agentActivitySchema = z.object({
  tokenId: tokenIdSchema,
  agentName: z.string().optional(),
  agentImageUrl: z.string().optional(),
  agentUri: z.string().optional(),
  rows: z.number().int().min(0),
  reviewers: z.number().int().min(0),
  average: z.number().nullable(),
});

const suspectReviewerSchema = z.object({
  client: addressSchema,
  rows: z.number().int().min(0),
  agents: z.number().int().min(0),
  average: z.number().nullable(),
  labels: z.array(reviewerLabelSchema),
  suspicion: z.number().int().min(0),
});

const lookalikeAgentSchema = z.object({
  tokenId: tokenIdSchema,
  agentName: z.string().optional(),
  agentImageUrl: z.string().optional(),
  agentUri: z.string().optional(),
});

const lookalikeGroupSchema = z.object({
  agents: z.array(lookalikeAgentSchema),
  reviewers: z.array(addressSchema),
  similarity: z.number(),
});

/** Feedback counts per UTC day, for the volume chart. */
const volumeBucketSchema = z.object({
  /** Unix seconds at the start of the day. */
  day: z.number().int(),
  clean: z.number().int().min(0),
  revoked: z.number().int().min(0),
});

/**
 * One chain's whole feedback history, analysed: the network-health tiles and
 * tabs need every row, so the server computes them once and caches the answer.
 */
export const networkHealthSchema = z.object({
  chainId: z.number().int().positive(),
  rows: z.number().int().min(0),
  agents: z.number().int().min(0),
  reviewers: z.number().int().min(0),
  average: z.number().nullable(),
  rawAverage: z.number().nullable(),
  perfectShare: z.number().nullable(),
  revoked: z.number().int().min(0),
  /** Unix seconds of the oldest and newest dated rows. */
  from: z.number().int().optional(),
  to: z.number().int().optional(),
  /** Scored rating values, normalised to 0–100, for the distribution chart. */
  ratingValues: z.array(z.number()),
  topAgents: z.array(agentActivitySchema),
  suspects: z.array(suspectReviewerSchema),
  lookalikes: z.array(lookalikeGroupSchema),
  volume: z.array(volumeBucketSchema),
});

export type NetworkHealthPayload = z.infer<typeof networkHealthSchema>;
