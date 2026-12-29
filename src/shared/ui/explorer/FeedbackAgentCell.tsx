import type { ChainInfo, FeedbackEvent } from '../../lib/explorer';
import { AgentCell } from './AgentCell';

export function FeedbackAgentCell({ row, chain }: { row: FeedbackEvent; chain: ChainInfo }) {
  return (
    <td>
      <AgentCell
        name={row.agentName}
        image={row.agentImageUrl}
        uri={row.agentUri}
        tokenId={row.tokenId}
        seed={`${row.chainId ?? chain.chainId}:${row.tokenId.toString()}`}
      />
    </td>
  );
}
