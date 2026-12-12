// Published formula lives in shared/ so the indexer and the UI run one engine.
export * from '@shared/reputation/kinds';

import type { Kind } from '@shared/reputation/kinds';
import type { DocsAnchor } from '../docsAnchors';

/** The docs paragraph behind each feedback-kind chip. */
export const KIND_DOCS: Record<Kind, DocsAnchor> = {
  rating: 'rating-only',
  outcome: 'rating-only',
  telemetry: 'telemetry',
  metric: 'raw-onchain',
  unknown: 'rating-only',
};
