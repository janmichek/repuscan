import { useNavigate } from '@tanstack/react-router';
import {
  CHAINS,
  formatDate,
  formatTimeline,
  useIsStarred,
  useRegistrationFile,
  type IndexedAgent,
  type RegistrationFile,
} from '../../../shared/lib/explorer';
import type { Network } from '@shared/schemas';
import { AgentChainCell } from './cells/AgentChainCell';
import { AgentIdentityCell } from './cells/AgentIdentityCell';
import { AgentOwnerCell } from './cells/AgentOwnerCell';
import { AgentScoreCell } from './cells/AgentScoreCell';
import { AgentServicesCell } from './cells/AgentServicesCell';
import { Hint } from '../../../shared/ui';

type Props = {
  agent: IndexedAgent;
  chains: Map<number, Network>;
  live?: boolean | undefined;
  pinned?: boolean | undefined;
};

function isNestedControl(target: EventTarget | null): boolean {
  if (!(target instanceof Element)) return false;

  return Boolean(target.closest('a, button, input, select, textarea, label'));
}

/** The URI to read when the index stored incomplete metadata, else undefined. */
function missingMetadataUri(agent: IndexedAgent): string | undefined {
  if (agent.name && agent.imageUrl) return undefined;

  return agent.agentUri;
}

type Identity = {
  name: string;
  image?: string | undefined;
  description?: string | undefined;
};

/** Indexed fields win; the registration file fills whatever the index missed. */
function identityOf(agent: IndexedAgent, file: RegistrationFile | null | undefined): Identity {
  const identity: Identity = {
    name: agent.name ?? file?.name ?? `Agent #${agent.tokenId.toString()}`,
  };

  const image = agent.imageUrl ?? file?.image;
  const description = agent.description ?? file?.description;

  if (image) identity.image = image;

  if (description) identity.description = description;

  return identity;
}

function resolvingMetadata(
  agent: IndexedAgent,
  file: RegistrationFile | null | undefined
): boolean {
  return file === undefined && missingMetadataUri(agent) !== undefined;
}

export function AgentRow({ agent, chains, live, pinned }: Props) {
  const navigate = useNavigate();
  const known = CHAINS.find((chain) => chain.chainId === agent.chainId);
  const chain = chains.get(agent.chainId);
  // The index stores flattened metadata; when it missed any, read the
  // registration file the same way the agent page does.
  const file = useRegistrationFile(missingMetadataUri(agent));
  const identity = identityOf(agent, file);
  const services = agent.protocols.map((protocol) => protocol.toUpperCase());
  const createdAt = agent.createdAt ? formatTimeline(agent.createdAt) : '—';
  const createdTitle = agent.createdAt ? formatDate(agent.createdAt) : undefined;
  const starred = useIsStarred('agent', agent.chainId, agent.tokenId);
  const rowClass = `row-link${pinned || starred ? ' starred' : ''}`;

  function open() {
    if (known) {
      void navigate({
        to: '/agents/$slug/$id',
        params: { slug: known.slug, id: agent.tokenId.toString() },
      });

      return;
    }

    void navigate({
      to: '/scan/$chainId/$id',
      params: { chainId: String(agent.chainId), id: agent.tokenId.toString() },
    });
  }

  return (
    <tr
      className={rowClass}
      role="link"
      tabIndex={0}
      aria-label={`Open ${identity.name}`}
      onClick={(event) => {
        if (isNestedControl(event.target)) return;

        open();
      }}
      onKeyDown={(event) => {
        if (isNestedControl(event.target)) return;

        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          open();
        }
      }}
    >
      <AgentIdentityCell
        agent={agent}
        name={identity.name}
        image={identity.image}
        description={identity.description}
        pending={resolvingMetadata(agent, file)}
      />
      <td className="num">#{agent.tokenId.toString()}</td>
      <AgentChainCell agent={agent} chain={chain} />
      <AgentServicesCell agent={agent} services={services} />
      <AgentScoreCell agent={agent} live={live} />
      <td className="num feedback-count">
        {agent.feedbackCount}
        <span className="feedback-unit">feedback</span>
      </td>
      <AgentOwnerCell agent={agent} known={known} />
      <td className="num">
        <Hint text={createdTitle} plain>
          <span>{createdAt}</span>
        </Hint>
      </td>
    </tr>
  );
}
