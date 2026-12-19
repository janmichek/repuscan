import { Link } from '@tanstack/react-router';
import type { ChainInfo, LookalikeGroup } from '../../../shared/lib/explorer';
import { AgentAvatar } from '../../../shared/ui';

type Props = {
  agents: LookalikeGroup['agents'];
  chain: ChainInfo;
  hidden: number;
  onMore: () => void;
};

export function LookalikeAgentLinks({ agents, chain, hidden, onMore }: Props) {
  return (
    <div className="lookalike-agents">
      {agents.map((agent) => {
        const label = agent.agentName ?? `#${agent.tokenId.toString()}`;

        return (
          <Link
            key={agent.tokenId.toString()}
            to="/agents/$slug/$id"
            params={{ slug: chain.slug, id: agent.tokenId.toString() }}
            className="lookalike-agent"
          >
            <AgentAvatar label={label} seed={`${chain.chainId}:${agent.tokenId.toString()}`} />
            <span>{label}</span>
          </Link>
        );
      })}
      {hidden > 0 ? (
        <button
          type="button"
          className="chip chip-more"
          aria-label={`Show the remaining ${hidden} agents`}
          onClick={onMore}
        >
          +{hidden} more
        </button>
      ) : null}
    </div>
  );
}
