import type { ChainInfo } from '../../../shared/lib/explorer';
import type { AgentActivity } from '../../../shared/lib/explorer';
import {
  EmptyState,
  SortHeaderRow,
  useTable,
  type TableColumn,
  TableWrap,
} from '../../../shared/ui';
import { NetworkAgentRow } from './NetworkAgentRow';

const AGENT_COLUMNS: TableColumn<AgentActivity>[] = [
  { key: 'agent', label: 'Agent', value: (row) => row.agentName ?? `Agent #${row.tokenId}` },
  { key: 'reviews', label: 'Feedback', numeric: true, value: (row) => row.rows },
  { key: 'reviewers', label: 'Reviewers', numeric: true, value: (row) => row.reviewers },
  { key: 'average', label: 'Avg rating', numeric: true, value: (row) => row.average },
];

export function NetworkAgents({ rows, chain }: { rows: AgentActivity[]; chain: ChainInfo }) {
  const { sorted, state, toggle, columns } = useTable(rows, AGENT_COLUMNS);

  if (rows.length === 0)
    return <EmptyState title="No agent activity" hint="No agent on this chain has feedback yet." />;

  return (
    <TableWrap>
      <table>
        <thead>
          <SortHeaderRow columns={columns} state={state} toggle={toggle} />
        </thead>
        <tbody>
          {sorted.map((row) => (
            <NetworkAgentRow key={row.tokenId.toString()} row={row} chain={chain} />
          ))}
        </tbody>
      </table>
    </TableWrap>
  );
}
