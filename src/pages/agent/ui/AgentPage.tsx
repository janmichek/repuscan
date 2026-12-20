import { Link } from '@tanstack/react-router';
import {
  AgentAvatar,
  AgentHeadSkeleton,
  AgentQueryError,
  ChainIcon,
  ChainName,
  EmptyState,
  EntityHead,
  ReputationPanel,
  Skeleton,
  StarButton,
} from '../../../shared/ui';
import { agentScanUrl, useOwnerAgentCount } from '../../../shared/lib/explorer';
import { AgentIdentityTab } from './AgentIdentityTab';
import { useAgentDetail } from './useAgentDetail';

export function AgentPage() {
  const { chain, id, agentQuery, agent, file, tagScales, waiting } = useAgentDetail();
  const name = file?.name ?? `Agent #${id}`;
  const ownerAgents = useOwnerAgentCount(chain, agent?.owner);

  if (agentQuery.error) {
    return <AgentQueryError error={agentQuery.error} reload={agentQuery.reload} />;
  }

  if (waiting || agent === undefined) {
    return <AgentHeadSkeleton tabs />;
  }

  if (!chain) return null;

  if (agent === null) {
    return (
      <EmptyState
      titleLevel={1}
        title={`Agent #${id} not found`}
        hint={
          <>
            No such token in the <ChainName chainId={chain.chainId} name={chain.name} /> identity
            registry.
          </>
        }
        action={
          <Link className="btn btn-primary" to="/agents/$slug" params={{ slug: chain.slug }}>
            Browse {chain.name} agents
          </Link>
        }
      />
    );
  }

  const fileLoading = file === undefined;
  const rawJson = file ? JSON.stringify(file.raw, null, 2) : undefined;

  const overviewTop = fileLoading ? (
    <div className="skeleton-stack description" aria-busy="true">
      <span className="sr-only">Loading registration file</span>
      <Skeleton block width="88%" />
      <Skeleton block width="64%" />
    </div>
  ) : file?.description ? (
    <section className="agent-description" aria-label="Agent description">
      <p className="agent-description-label">Description</p>
      <p className="agent-description-text">{file.description}</p>
    </section>
  ) : file === null ? (
    <p className="notice">
      {agent.agentURI
        ? 'The registration file could not be loaded (unreachable host, blocked by CORS, or not JSON). On-chain data is on the Identity tab.'
        : 'This agent has no metadata URI set. On-chain data is on the Identity tab.'}
    </p>
  ) : undefined;

  return (
    <>
      <EntityHead
        kicker="Agent"
        mark={
          <AgentAvatar
            large
            pending={fileLoading}
            image={file?.image}
            label={file?.name ?? ''}
            seed={`${chain.chainId}:${agent.tokenId.toString()}`}
          />
        }
        title={fileLoading ? <Skeleton width="12em" height="1.2em" /> : name}
        subtitle={
          <>
            <ChainIcon chainId={chain.chainId} name={chain.name} size={13} /> {chain.chainId}:
            {agent.tokenId.toString()}
          </>
        }
        meta={
          <>
            {fileLoading ? (
              <>
                <Skeleton width="4.2em" height="1.35em" radius="999px" />
                <Skeleton width="3.2em" height="1.35em" radius="999px" />
              </>
            ) : (
              <>
                {file?.x402Support ? <span className="chip accent">x402</span> : null}
                {(file?.supportedTrust ?? []).map((trust) => (
                  <span key={trust} className="chip">
                    {trust}
                  </span>
                ))}
              </>
            )}
          </>
        }
        actions={
          <>
            <StarButton
              kind="agent"
              chainId={chain.chainId}
              id={agent.tokenId}
              label={name}
              {...(file?.image ? { image: file.image } : {})}
            />
            <a href={agentScanUrl(chain, agent.tokenId)} target="_blank" rel="noopener noreferrer">
              8004scan<span className="ext-arrow" aria-hidden="true"> ↗</span>
            </a>
          </>
        }
      />

      <ReputationPanel
        agent={agent}
        chain={chain}
        file={file}
        ownerAgentCount={ownerAgents.data}
        tagScales={tagScales}
        overviewTop={overviewTop}
        identity={
          <AgentIdentityTab
            agent={agent}
            chain={chain}
            file={file}
            rawJson={rawJson}
            ownerAgents={ownerAgents.data}
          />
        }
      />
    </>
  );
}
