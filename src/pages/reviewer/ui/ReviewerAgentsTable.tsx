import { useNavigate } from '@tanstack/react-router';
import { formatNumber, type ReviewerProfile } from '../../../shared/lib/explorer';
import { AgentAvatar, useTable, type TableColumn } from '../../../shared/ui';
import { ReviewerTablePanel } from './ReviewerTablePanel';
import { openReviewerAgent } from './openReviewerAgent';
import { useTablePage } from '../../../shared/lib/explorer';

type AgentShare = ReviewerProfile['perAgent'][number];

type Props = { agents: AgentShare[]; slug: string };

const PAGE_SIZE = 25;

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
  const paged = useTablePage(sorted, PAGE_SIZE);
  const open = openReviewerAgent(navigate, slug);

  function onToggle(key: string) {
    paged.resetPage();
    toggle(key);
  }

  return (
    <ReviewerTablePanel
      tableClassName="reviewer-agents-table"
      columns={columns}
      sortState={state}
      onToggle={onToggle}
      paged={paged}
    >
      {paged.rows.map((agent) => (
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
            <div className="agent-cell">
              <AgentAvatar
                label={agent.agentName ?? `Agent #${agent.tokenId.toString()}`}
                seed={`${agent.chainId ?? ''}:${agent.tokenId.toString()}`}
              />
              <div className="agent-name">
                <span className="agent-title">
                  {agent.agentName ?? `Agent #${agent.tokenId.toString()}`}
                </span>
                <small className="muted">#{agent.tokenId.toString()}</small>
              </div>
            </div>
          </td>
          <td className="num">{agent.rows}</td>
          <td className="num">
            {agent.ratingAverage === null ? '—' : formatNumber(agent.ratingAverage)}
          </td>
          <td className="num">{agent.revoked || ''}</td>
        </tr>
      ))}
    </ReviewerTablePanel>
  );
}
