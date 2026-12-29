import { Link } from '@tanstack/react-router';
import type { ChainInfo, LookalikeGroup } from '../../../shared/lib/explorer';
import { useAgentIdentity } from '../../../shared/lib/explorer';
import { AgentAvatar } from '../../../shared/ui';

type Props = { agent: LookalikeGroup['agents'][number]; chain: ChainInfo };

export function LookalikeAgentLink({ agent, chain }: Props) {
  const identity = useAgentIdentity({
    name: agent.agentName,
    image: agent.agentImageUrl,
    uri: agent.agentUri,
  });

  const label = identity.name ?? `#${agent.tokenId.toString()}`;

  return (
    <Link
      to="/agents/$slug/$id"
      params={{ slug: chain.slug, id: agent.tokenId.toString() }}
      className="lookalike-agent"
    >
      <AgentAvatar
        image={identity.image}
        label={label}
        seed={`${chain.chainId}:${agent.tokenId.toString()}`}
      />
      <span>{label}</span>
    </Link>
  );
}
