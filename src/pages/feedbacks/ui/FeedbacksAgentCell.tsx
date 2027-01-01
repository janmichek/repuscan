import type { FeedbackEvent } from '../../../shared/lib/explorer';
import { AgentCell } from '../../../shared/ui';

export function FeedbacksAgentCell({ row }: { row: FeedbackEvent }) {
  return (
    <td className="agent-td">
      <AgentCell
        name={row.agentName}
        image={row.agentImageUrl}
        uri={row.agentUri}
        tokenId={row.tokenId}
        seed={`${row.chainId ?? ''}:${row.tokenId.toString()}`}
      />
    </td>
  );
}
