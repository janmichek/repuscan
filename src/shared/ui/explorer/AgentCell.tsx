import { Link } from '@tanstack/react-router';
import type { MouseEvent } from 'react';
import { useAgentIdentity } from '../../lib/explorer';
import { AgentAvatar } from '../marks/AgentAvatar';

type Props = {
  name?: string | undefined;
  image?: string | undefined;
  uri?: string | null | undefined;
  tokenId: bigint | string;
  seed: string;
  /** Set to link the agent name to its detail page. */
  slug?: string | undefined;
  onLinkClick?: ((event: MouseEvent<HTMLAnchorElement>) => void) | undefined;
};

/** Agent avatar, name and token id, as shown in feedback and directory tables. */
export function AgentCell({ name, image, uri, tokenId, seed, slug, onLinkClick }: Props) {
  const id = tokenId.toString();
  const identity = useAgentIdentity({ name, image, uri });
  const avatarLabel = identity.name ?? `Agent #${id}`;
  const title = identity.name ?? 'Agent';

  return (
    <div className="agent-cell">
      <AgentAvatar label={avatarLabel} seed={seed} image={identity.image} />
      <div className="agent-name">
        {slug ? (
          <Link
            to="/agents/$slug/$id"
            params={{ slug, id }}
            className="agent-title"
            onClick={onLinkClick}
          >
            {title}
          </Link>
        ) : (
          <span className="agent-title">{title}</span>
        )}
        <small className="muted">#{id}</small>
      </div>
    </div>
  );
}
