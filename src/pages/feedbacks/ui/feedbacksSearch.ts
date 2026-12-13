import type { FeedbackListQuery } from '../../../shared/api';

type FeedbackSort = NonNullable<FeedbackListQuery['sort']>;

type FeedbackOrder = NonNullable<FeedbackListQuery['order']>;

const SORTS: FeedbackSort[] = ['network', 'agent', 'reviewer', 'value', 'when'];

/** Columns whose values read best largest-first. */
const NUMERIC: FeedbackSort[] = ['network', 'value', 'when'];

export function parseFeedbackSort(value: string | undefined): FeedbackSort | undefined {
  return SORTS.find((sort) => sort === value);
}

export function parseFeedbackOrder(
  sort: FeedbackSort | undefined,
  value: string | undefined
): FeedbackOrder {
  if (value === 'asc' || value === 'desc') return value;

  return sort && NUMERIC.includes(sort) ? 'desc' : 'asc';
}

/** The next sort after a header click: flip the direction of the active column. */
export function nextFeedbackSort(
  sort: FeedbackSort | undefined,
  order: FeedbackOrder,
  next: string
): { sort: FeedbackSort; order: FeedbackOrder } | undefined {
  const key = SORTS.find((candidate) => candidate === next);

  if (key === undefined) return undefined;

  if (sort === key) return { sort: key, order: order === 'asc' ? 'desc' : 'asc' };

  return { sort: key, order: NUMERIC.includes(key) ? 'desc' : 'asc' };
}
