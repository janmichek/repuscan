import { z } from 'zod';

import { pageQueryFields } from './pageQuery';

// Same wire address shape as `schemas.ts`; kept local so the two contract
// modules do not import each other.
const addressSchema = z.string().regex(/^0x[0-9a-fA-F]{40}$/);
const tokenIdSchema = z.string().regex(/^\d+$/);

const reviewerLabelSchema = z.enum(['rubber-stamp', 'single-agent', 'bulk', 'mass', 'harsh']);

/** One row of the reviewer directory; the detail page derives the full profile. */
const reviewerEntrySchema = z.object({
  address: addressSchema,
  reviews: z.number().int().min(0),
  agents: z.number().int().min(0),
  ratingAverage: z.number().nullable(),
  chainIds: z.array(z.number().int()),
  flags: z.array(reviewerLabelSchema),
});

export const reviewerPageSchema = z.object({
  items: z.array(reviewerEntrySchema),
  /** Reviewers in scope. */
  total: z.number().int().min(0),
  /** Feedback rows in scope. */
  reviews: z.number().int().min(0),
  /** Reviewers in scope with at least one flag. */
  flagged: z.number().int().min(0),
  hasMore: z.boolean(),
});

/** One entry per `/api/reviewers` query parameter. */
export const reviewerQueryFields = pageQueryFields(100);

export const reviewerQuerySchema = z.object(reviewerQueryFields);

export type ReviewerPagePayload = z.infer<typeof reviewerPageSchema>;

export type ReviewerQueryParams = z.infer<typeof reviewerQuerySchema>;

const reviewerModeSchema = z.object({ value: z.number(), share: z.number() });

const reviewerAgentShareSchema = z.object({
  tokenId: tokenIdSchema,
  chainId: z.number().int().optional(),
  agentName: z.string().optional(),
  agentImageUrl: z.string().optional(),
  agentUri: z.string().optional(),
  rows: z.number().int().min(0),
  average: z.number().nullable(),
  ratingAverage: z.number().nullable(),
  revoked: z.number().int().min(0),
});

const reviewerActivitySchema = z.object({
  /** Unix seconds at the start of the UTC day. */
  day: z.number().int(),
  count: z.number().int().min(0),
});

/** One reviewer's full precomputed profile across the scoped index. */
export const reviewerProfileSchema = z.object({
  address: addressSchema,
  rows: z.number().int().min(0),
  revoked: z.number().int().min(0),
  agents: z.number().int().min(0),
  average: z.number().nullable(),
  mode: reviewerModeSchema.nullable(),
  ratingRows: z.number().int().min(0),
  ratingAverage: z.number().nullable(),
  ratingValues: z.array(z.number()),
  ratingMode: reviewerModeSchema.nullable(),
  first: z.number().int().optional(),
  last: z.number().int().optional(),
  peakPerDay: z.number().int().min(0),
  perAgent: z.array(reviewerAgentShareSchema),
  chainIds: z.array(z.number().int()),
  labels: z.array(reviewerLabelSchema),
  activity: z.array(reviewerActivitySchema),
});

/** One entry per `/api/reviewers/{address}` query parameter. */
export const reviewerProfileQueryFields = {
  env: z.enum(['mainnet', 'testnet']).optional(),
  chain: z.coerce.number().int().positive().optional(),
};

export const reviewerProfileQuerySchema = z.object(reviewerProfileQueryFields);

export type ReviewerProfilePayload = z.infer<typeof reviewerProfileSchema>;

export type ReviewerProfileQueryParams = z.infer<typeof reviewerProfileQuerySchema>;
