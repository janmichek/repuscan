import type { FeedbackEvent } from '../../../shared/lib/explorer';

export function FeedbacksAgentCell({ row }: { row: FeedbackEvent }) {
  const fallback = `Agent #${row.tokenId}`;
  const name = row.agentName ?? fallback;

  return (
    <td>
      {name} {name === fallback ? null : <small className="muted">#{row.tokenId.toString()}</small>}
    </td>
  );
}
