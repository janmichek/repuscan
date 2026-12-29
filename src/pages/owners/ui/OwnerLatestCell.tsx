import { Link } from '@tanstack/react-router';
import { chainById, useAgentIdentity, type OwnerEntry } from '../../../shared/lib/explorer';
import { AgentAvatar, ChainIcon } from '../../../shared/ui';

type Props = {
  latest: OwnerEntry['latest'];
  slug: string;
  showNetworks: boolean;
};

export function OwnerLatestCell({ latest, slug, showNetworks }: Props) {
  const chain = chainById(latest.chainId);
  const id = latest.tokenId.toString();

  const identity = useAgentIdentity({
    name: latest.name,
    image: latest.imageUrl,
    uri: latest.agentUri,
  });

  const label = identity.name ?? `Agent #${id}`;

  return (
    <td className="num owner-latest-cell">
      <div className="owner-latest">
        <Link
          to="/agents/$slug/$id"
          params={{ slug, id }}
          className="owner-latest-link"
          onClick={(event) => event.stopPropagation()}
        >
          <AgentAvatar
            image={identity.image}
            pending={identity.pending}
            label={label}
            seed={`${latest.chainId}:${id}`}
          />
          <span className="agent-name">
            {identity.name ? <span className="agent-title">{identity.name}</span> : null}
            <small className="muted">#{id}</small>
          </span>
        </Link>
        {showNetworks ? (
          <span className="chain-cell owner-latest-chain">
            <ChainIcon
              chainId={latest.chainId}
              name={chain?.name ?? String(latest.chainId)}
              size={14}
            />
            <span className="chain-name">{chain?.shortName}</span>
          </span>
        ) : null}
      </div>
    </td>
  );
}
