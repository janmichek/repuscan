import { Link } from '@tanstack/react-router';
import { Users } from 'lucide-react';
import type { ChainInfo } from '../../../shared/lib/explorer';
import { formatNumber } from '../../../shared/lib/explorer';
import type { AgentActivity } from '../../../shared/lib/explorer';
import {
  AgentAvatar,
  EmptyState,
  SortHeaderRow,
  useTable,
  type TableColumn,
  TableWrap,
} from '../../../shared/ui';

const AGENT_COLUMNS: TableColumn<AgentActivity>[] = [
  { key: 'agent', label: 'Agent', value: (row) => row.agentName ?? `Agent #${row.tokenId}` },
  { key: 'reviews', label: 'Feedback', numeric: true, value: (row) => row.rows },
  { key: 'reviewers', label: 'Reviewers', numeric: true, value: (row) => row.reviewers },
  { key: 'average', label: 'Avg rating', numeric: true, value: (row) => row.average },
];

export function NetworkAgents({ rows, chain }: { rows: AgentActivity[]; chain: ChainInfo }) {
  const { sorted, state, toggle, columns } = useTable(rows, AGENT_COLUMNS);

  if (rows.length === 0)
    return (
      <EmptyState
        icon={Users}
        title="No agent activity"
        hint="No agent on this chain has feedback yet."
      />
    );

  return (
    <TableWrap>
      <table>
        <thead>
          <SortHeaderRow columns={columns} state={state} toggle={toggle} />
        </thead>
        <tbody>
          {sorted.map((row) => {
            const fallback = `Agent #${row.tokenId.toString()}`;
            const name = row.agentName ?? fallback;

            return (
              <tr key={row.tokenId.toString()} className="row-link" role="link" tabIndex={0}>
                <td>
                  <div className="agent-cell">
                    <AgentAvatar label={name} seed={`${chain.chainId}:${row.tokenId.toString()}`} />
                    <div className="agent-name">
                      <Link
                        to="/agents/$slug/$id"
                        params={{ slug: chain.slug, id: row.tokenId.toString() }}
                        className="agent-title"
                      >
                        {name}
                      </Link>
                      {name === fallback ? null : (
                        <small className="muted">#{row.tokenId.toString()}</small>
                      )}
                    </div>
                  </div>
                </td>
                <td className="num">{row.rows}</td>
                <td className={`num${row.reviewers === 1 && row.rows > 2 ? ' warnText' : ''}`}>
                  {row.reviewers}
                </td>
                <td className="num">{formatNumber(row.average)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </TableWrap>
  );
}
