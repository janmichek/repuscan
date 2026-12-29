import { Link } from '@tanstack/react-router';
import type { AgentActivity, ChainInfo } from '../../../shared/lib/explorer';
import { formatNumber, useAgentIdentity } from '../../../shared/lib/explorer';
import { AgentAvatar } from '../../../shared/ui';

type Props = { row: AgentActivity; chain: ChainInfo };

export function NetworkAgentRow({ row, chain }: Props) {
  const fallback = `Agent #${row.tokenId.toString()}`;

  const identity = useAgentIdentity({
    name: row.agentName,
    image: row.agentImageUrl,
    uri: row.agentUri,
  });

  const name = identity.name ?? fallback;

  return (
    <tr className="row-link" role="link" tabIndex={0}>
      <td>
        <div className="agent-cell">
          <AgentAvatar
            image={identity.image}
            label={name}
            seed={`${chain.chainId}:${row.tokenId.toString()}`}
          />
          <div className="agent-name">
            <Link
              to="/agents/$slug/$id"
              params={{ slug: chain.slug, id: row.tokenId.toString() }}
              className="agent-title"
            >
              {name}
            </Link>
            {name === fallback ? null : <small className="muted">#{row.tokenId.toString()}</small>}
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
}
