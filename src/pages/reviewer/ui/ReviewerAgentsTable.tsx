import { useNavigate } from '@tanstack/react-router';
import { formatNumber, type ReviewerProfile } from '../../../shared/lib/explorer';
import { SortHeaderRow, useTable, type TableColumn, TableWrap } from '../../../shared/ui';
import { openReviewerAgent } from './openReviewerAgent';

type AgentShare = ReviewerProfile['perAgent'][number];

type Props = { agents: AgentShare[]; slug: string };

const AGENT_COLUMNS: TableColumn<AgentShare>[] = [
  {
    key: 'agent',
    label: 'Agent',
    value: (agent) => agent.agentName ?? `Agent #${agent.tokenId}`,
  },
  { key: 'reviews', label: 'Feedback', numeric: true, value: (agent) => agent.rows },
  { key: 'average', label: 'Avg rating', numeric: true, value: (agent) => agent.ratingAverage },
  { key: 'revoked', label: 'Revoked', numeric: true, value: (agent) => agent.revoked },
];

export function ReviewerAgentsTable({ agents, slug }: Props) {
  const navigate = useNavigate();
  const { sorted, state, toggle, columns } = useTable(agents, AGENT_COLUMNS);
  const open = openReviewerAgent(navigate, slug);

  return (
    <section className="panel">
      <h3>Agents it rated</h3>
      <TableWrap>
        <table>
          <thead>
            <SortHeaderRow columns={columns} state={state} toggle={toggle} />
          </thead>
          <tbody>
            {sorted.map((agent) => (
              <tr
                key={agent.tokenId.toString()}
                className="row-link"
                role="link"
                tabIndex={0}
                aria-label={`Open ${agent.agentName ?? `Agent #${agent.tokenId}`}`}
                onClick={(event) => open(agent.tokenId, event)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    open(agent.tokenId);
                  }
                }}
              >
                <td>
                  {agent.agentName ?? `Agent #${agent.tokenId}`}
                  <small className="muted"> #{agent.tokenId}</small>
                </td>
                <td className="num">{agent.rows}</td>
                <td className="num">
                  {agent.ratingAverage === null ? '—' : formatNumber(agent.ratingAverage)}
                </td>
                <td className="num">{agent.revoked || ''}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </TableWrap>
    </section>
  );
}
