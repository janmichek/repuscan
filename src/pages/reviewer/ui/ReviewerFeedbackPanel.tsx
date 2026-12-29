import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import type { Address } from 'viem';
import { fetchFeedbacks, type FeedbackListQuery } from '../../../shared/api';
import { errorMessage, type ChainInfo } from '../../../shared/lib/explorer';
import {
  ErrorState,
  TableSkeleton,
  columnLabels,
  latestFeedbackColumns,
  numericLabels,
  useFeedbackOpen,
} from '../../../shared/ui';
import { ReviewerFeedbackRow } from './ReviewerFeedbackRow';
import { ReviewerTablePanel } from './ReviewerTablePanel';

type Props = { chain: ChainInfo; address: Address; total: number };

type FeedbackSortKey = 'agent' | 'value' | 'when';

type SortState = { key: FeedbackSortKey; order: 'asc' | 'desc' };

const PAGE_SIZE = 25;

function sortKeyOf(key: string): FeedbackSortKey | undefined {
  return key === 'agent' || key === 'value' || key === 'when' ? key : undefined;
}

function nextSort(current: SortState | null, key: FeedbackSortKey): SortState {
  if (current?.key === key) {
    return { key, order: current.order === 'asc' ? 'desc' : 'asc' };
  }

  return { key, order: key === 'agent' ? 'asc' : 'desc' };
}

function feedbackParams(
  chain: ChainInfo,
  address: Address,
  paging: { page: number; pageSize: number; sort: SortState | null }
): FeedbackListQuery {
  const params: FeedbackListQuery = {
    chain: chain.chainId,
    client: address,
    page: paging.page,
    pageSize: paging.pageSize,
  };

  if (paging.sort) {
    params.sort = paging.sort.key;
    params.order = paging.sort.order;
  }

  return params;
}

function rowKey(row: {
  chainId?: number;
  tokenId: bigint;
  client: string;
  index?: number;
  txHash?: string;
  feedbackURI?: string;
}): string {
  return `${row.chainId ?? 0}:${row.tokenId}:${row.client}:${row.index ?? row.txHash ?? row.feedbackURI ?? ''}`;
}

export function ReviewerFeedbackPanel({ chain, address, total }: Props) {
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(PAGE_SIZE);
  const [sort, setSort] = useState<SortState | null>(null);
  const columns = latestFeedbackColumns(false);
  const open = useFeedbackOpen(chain.slug);

  const query = useQuery({
    queryKey: ['reviewers', 'feedback', chain.chainId, address, page, pageSize, sort],
    queryFn: () => fetchFeedbacks(feedbackParams(chain, address, { page, pageSize, sort })),
  });

  if (query.isLoading) {
    return (
      <TableSkeleton
        label="Loading reviewer feedback"
        headers={columnLabels(columns)}
        numeric={numericLabels(columns)}
      />
    );
  }

  if (query.isError) {
    return (
      <ErrorState
        message={`Could not load reviewer feedback: ${errorMessage(query.error)}`}
        onRetry={() => {
          void query.refetch();
        }}
        titleLevel={2}
      />
    );
  }

  const rows = query.data?.items ?? [];

  const paged = {
    rows,
    page,
    pageSize,
    total: query.data?.total ?? total,
    hasMore: query.data?.hasMore ?? false,
    goPage: setPage,
    setPageSize: (next: number) => {
      setPageSize(next);
      setPage(0);
    },
    resetPage: () => setPage(0),
  };

  function toggle(key: string) {
    const next = sortKeyOf(key);

    if (!next) return;

    setPage(0);
    setSort((current) => nextSort(current, next));
  }

  return (
    <ReviewerTablePanel
      tableClassName="reviewer-feedback-table"
      columns={columns}
      sortState={(key) => (sort?.key === key ? sort.order : null)}
      onToggle={toggle}
      paged={paged}
    >
      {paged.rows.map((row) => (
        <ReviewerFeedbackRow key={rowKey(row)} row={row} chain={chain} onOpen={open} />
      ))}
    </ReviewerTablePanel>
  );
}
