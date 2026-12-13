import { ShieldCheck } from 'lucide-react';
import type { ChainInfo } from '../../../shared/lib/explorer';
import { useSort, useTablePage } from '../../../shared/lib/explorer';
import type { SuspectReviewer } from '../../../shared/lib/explorer';
import {
  EmptyState,
  PAGE_SIZE_OPTIONS,
  Pagination,
  SortHeader,
  TableWrap,
} from '../../../shared/ui';
import { SuspectRow } from './SuspectRow';

const PAGE_SIZE = 25;

const SORTS = [
  { key: 'reviewer', value: (row: SuspectReviewer) => row.client },
  { key: 'reviews', value: (row: SuspectReviewer) => row.rows, numeric: true },
  { key: 'agents', value: (row: SuspectReviewer) => row.agents, numeric: true },
  { key: 'average', value: (row: SuspectReviewer) => row.average, numeric: true },
];

export function NetworkSuspects({ rows, chain }: { rows: SuspectReviewer[]; chain: ChainInfo }) {
  const { sorted, state, toggle } = useSort(rows, SORTS);
  const paged = useTablePage(sorted, PAGE_SIZE);

  function onToggle(key: string) {
    paged.resetPage();
    toggle(key);
  }

  if (rows.length === 0)
    return (
      <EmptyState
        icon={ShieldCheck}
        title="No suspect reviewers"
        hint="No reviewer on this chain trips a reviewer rule."
      />
    );

  return (
    <>
      <TableWrap>
        <table>
          <thead>
            <tr>
              <SortHeader
                label="Reviewer"
                active={state('reviewer')}
                onSort={() => onToggle('reviewer')}
              />
              <SortHeader
                label="Reviews"
                numeric
                active={state('reviews')}
                onSort={() => onToggle('reviews')}
              />
              <SortHeader
                label="Agents"
                numeric
                active={state('agents')}
                onSort={() => onToggle('agents')}
              />
              <SortHeader
                label="Avg rating"
                numeric
                active={state('average')}
                onSort={() => onToggle('average')}
              />
              <th>Reason</th>
            </tr>
          </thead>
          <tbody>
            {paged.rows.map((row) => (
              <SuspectRow key={row.client} row={row} chain={chain} />
            ))}
          </tbody>
        </table>
      </TableWrap>
      <Pagination
        page={paged.page}
        pageSize={paged.pageSize}
        total={paged.total}
        hasMore={paged.hasMore}
        onPage={paged.goPage}
        pageSizeOptions={PAGE_SIZE_OPTIONS}
        onPageSize={paged.setPageSize}
      />
    </>
  );
}
