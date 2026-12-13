import type { IndexedAgent } from '../../../../shared/lib/explorer';
import { AgentAvatar, StarButton } from '../../../../shared/ui';

type Props = {
  agent: IndexedAgent;
  name: string;
  image?: string | undefined;
  description?: string | undefined;
  pending?: boolean | undefined;
};

export function AgentIdentityCell({ agent, name, image, description, pending }: Props) {
  return (
    <td>
      <div className="agent-cell">
        <StarButton
          kind="agent"
          variant="icon"
          chainId={agent.chainId}
          id={agent.tokenId}
          label={name}
          {...(image ? { image } : {})}
        />
        <AgentAvatar
          pending={pending}
          image={image}
          label={name}
          seed={`${agent.chainId}:${agent.tokenId}`}
        />
        <div className="agent-name">
          <span className="agent-title">{name}</span>
          <small>
            <span className="mobile-feedback">
              {agent.feedbackCount} feedback{description ? ' · ' : ''}
            </span>
            {description}
          </small>
        </div>
      </div>
    </td>
  );
}
