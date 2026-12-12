import type { ReviewerLabel } from '@shared/reviewers';
import type { DocsAnchor } from './docsAnchors';

/** The docs paragraph behind each reviewer label chip. */
export const LABEL_DOCS: Record<ReviewerLabel, DocsAnchor> = {
  'rubber-stamp': 'rubber-stamp',
  'single-agent': 'single-agent',
  bulk: 'bulk-writer',
  mass: 'mass-reviewer',
  harsh: 'harsh',
};
