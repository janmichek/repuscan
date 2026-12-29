import { z } from 'zod';

import { pageQueryFields } from './pageQuery';

// Same wire shapes as `schemas.ts`; kept local so the two contract modules do
// not import each other.
const addressSchema = z.string().regex(/^0x[0-9a-fA-F]{40}$/);
const tokenIdSchema = z.string().regex(/^\d+$/);
const hexSchema = z.string().regex(/^0x[0-9a-fA-F]*$/);

/** One feedback row of the cross-agent feed. */
const feedbackEventSchema = z.object({
  chainId: z.number().int(),
  tokenId: tokenIdSchema,
  client: addressSchema,
  index: z.number().int().min(0),
  value: z.number(),
  tag1: z.string().optional(),
  tag2: z.string().optional(),
  endpoint: z.string().optional(),
  feedbackURI: z.string().optional(),
  revoked: z.boolean(),
  createdAt: z.number().int(),
  txHash: hexSchema.optional(),
  agentName: z.string().optional(),
  agentImageUrl: z.string().optional(),
  agentUri: z.string().optional(),
  agentOwner: addressSchema.optional(),
  agentWallet: addressSchema.optional(),
});

export const feedbackPageSchema = z.object({
  items: z.array(feedbackEventSchema),
  hasMore: z.boolean(),
  /** Rows matching the query across the whole index, for the page header. */
  total: z.number().int().min(0).optional(),
  /** Distinct agents rated by those rows. */
  agents: z.number().int().min(0).optional(),
  /** Distinct reviewers behind those rows. */
  reviewers: z.number().int().min(0).optional(),
});

/** Sorts the feedback list can run; the values are the UI's column names. */
const feedbackSortSchema = z.enum(['network', 'agent', 'reviewer', 'value', 'when']);

/** One entry per `/api/feedbacks` query parameter. */
export const feedbackQueryFields = {
  ...pageQueryFields(250),
  /** Only rows left by this reviewer address. */
  client: addressSchema.optional(),
  sort: feedbackSortSchema.optional(),
  order: z.enum(['asc', 'desc']).optional(),
};

export const feedbackQuerySchema = z.object(feedbackQueryFields);

export type FeedbackEventRow = z.infer<typeof feedbackEventSchema>;

export type FeedbackPagePayload = z.infer<typeof feedbackPageSchema>;

export type FeedbackQueryParams = z.infer<typeof feedbackQuerySchema>;
