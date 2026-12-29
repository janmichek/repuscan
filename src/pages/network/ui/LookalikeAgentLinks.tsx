import type { ChainInfo, LookalikeGroup } from '../../../shared/lib/explorer';
import { LookalikeAgentLink } from './LookalikeAgentLink';

type Props = {
  agents: LookalikeGroup['agents'];
  chain: ChainInfo;
  hidden: number;
  onMore: () => void;
};

export function LookalikeAgentLinks({ agents, chain, hidden, onMore }: Props) {
  return (
    <div className="lookalike-agents">
      {agents.map((agent) => (
        <LookalikeAgentLink key={agent.tokenId.toString()} agent={agent} chain={chain} />
      ))}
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
