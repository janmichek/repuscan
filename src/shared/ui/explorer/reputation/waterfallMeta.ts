import type { LadderId } from '../../../lib/explorer/data/trustReport';
import type { DocsAnchor } from '../../../lib/explorer/data/docsAnchors';

export const STEP_DOCS = new Map<string, DocsAnchor>([
  ['all', 'raw-onchain'],
  ['revoked', 'revoked'],
  ['ratings', 'rating-only'],
  ['self', 'rating-only'],
  ['units', 'rating-unit'],
  ['cap', 'wallet-vote'],
  ['prior', 'prior'],
]);

/** Evidence rungs run dim → bright as the evidence gets stronger. */
export const LADDER_COLOR: Record<LadderId, string> = {
  bare: 'var(--chart-3)',
  context: 'var(--chart-2)',
  file: 'var(--mint-stroke)',
};

export function deltaClass(delta: number | null | undefined): string {
  if ((delta ?? 0) < -0.05) return 'bar-delta down';

  if ((delta ?? 0) > 0.05) return 'bar-delta up';

  return 'bar-delta';
}
