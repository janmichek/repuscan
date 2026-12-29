export type OwnerSort = 'created' | 'feedback' | 'id';

export type OwnerOrder = 'asc' | 'desc';

const OWNERS_PAGE_SIZE = 25;

type OwnerSearch = {
  page?: number;
  pageSize?: number;
  sort?: string;
  order?: OwnerOrder;
};

type SearchInput = {
  currentSort: OwnerSort | null;
  currentOrder: OwnerOrder;
  page?: number | undefined;
  pageSize?: number | undefined;
  sort?: OwnerSort | null | undefined;
  order?: OwnerOrder | undefined;
};

export function parseOwnerSort(value: string | undefined): OwnerSort | null {
  if (value === 'created') return 'created';

  if (value === 'feedback') return 'feedback';

  if (value === 'id') return 'id';

  return null;
}

export function parseOwnerOrder(value: string | undefined): OwnerOrder {
  return value === 'asc' ? 'asc' : 'desc';
}

/** URL pages are one-based; the source pages from zero. */
export function ownerPage(value: number | undefined): number {
  return Math.max(0, Math.trunc(Number(value) || 1) - 1);
}

export function ownerPageSize(value: number | undefined): number {
  return value ?? OWNERS_PAGE_SIZE;
}

/** Query for a page/sort change: omits defaults, so URLs stay short. */
export function ownerSearchFor(input: SearchInput): OwnerSearch {
  const sortValue = input.sort === undefined ? input.currentSort : input.sort;
  const orderValue = input.order ?? input.currentOrder;
  const target = input.page ?? 0;
  const search: OwnerSearch = {};

  if (sortValue) {
    search.sort = sortValue;

    if (orderValue === 'asc') search.order = 'asc';
  }

  if (target > 0) search.page = target + 1;

  if (input.pageSize !== undefined && input.pageSize !== OWNERS_PAGE_SIZE) {
    search.pageSize = input.pageSize;
  }

  return search;
}
