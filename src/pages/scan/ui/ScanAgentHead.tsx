import { AgentAvatar, EntityHead, StarButton } from '../../../shared/ui';
import type { ScanAgentDetail } from '../../../shared/lib/explorer';

type Props = {
  agent: ScanAgentDetail;
  id: string;
  scanUrl: string;
};

export function ScanAgentHead({ agent, id, scanUrl }: Props) {
  const name = agent.name ?? `Agent #${id}`;

  return (
    <EntityHead
      kicker="Agent"
      mark={
        <AgentAvatar
          large
          image={agent.imageUrl}
          label={name}
          seed={`${agent.chainId}:${agent.tokenId}`}
        />
      }
      title={name}
      subtitle={`${agent.chainId}:${agent.tokenId}`}
      meta={
        <>
          {agent.active === true ? <span className="chip ok">active</span> : null}
          {agent.active === false ? <span className="chip">inactive</span> : null}
          {agent.x402 ? <span className="chip accent">x402</span> : null}
          {agent.protocols.map((protocol) => (
            <span key={protocol} className="chip">
              {protocol}
            </span>
          ))}
          <span className="meta-actions">
            <StarButton
              kind="agent"
              chainId={agent.chainId}
              id={agent.tokenId}
              label={name}
              image={agent.imageUrl}
            />
            <a href={scanUrl} target="_blank" rel="noopener noreferrer">
              View on 8004scan
              <span className="ext-arrow" aria-hidden="true">
                {' '}
                ↗
              </span>
            </a>
          </span>
        </>
      }
    />
  );
}
