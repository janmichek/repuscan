import { Link } from '@tanstack/react-router';
import { ChevronDown, ChevronRight } from 'lucide-react';
import { useState } from 'react';
import { formatPercent, shortAddress } from '../../../shared/lib/explorer';
import type { ChainInfo, LookalikeGroup } from '../../../shared/lib/explorer';
import { AddressIdenticon } from '../../../shared/ui';

const PREVIEW_AGENTS = 8;
const PREVIEW_REVIEWERS = 4;

type Props = {
  group: LookalikeGroup;
  chain: ChainInfo;
};

export function LookalikeGroupCard({ group, chain }: Props) {
  const [open, setOpen] = useState(false);
  const agents = open ? group.agents : group.agents.slice(0, PREVIEW_AGENTS);
  const reviewers = open ? group.reviewers : group.reviewers.slice(0, PREVIEW_REVIEWERS);
  const hiddenAgents = group.agents.length - agents.length;
  const hiddenReviewers = group.reviewers.length - reviewers.length;

  return (
    <li className={`panel lookalike-group${open ? ' is-open' : ''}`}>
      <header className="lookalike-head">
        <div>
          <h4>{group.agents.length.toLocaleString()} agents</h4>
          <p className="muted lookalike-meta">
            {group.reviewers.length} shared reviewers · {formatPercent(group.similarity)} overlap
          </p>
        </div>
        <button
          type="button"
          className="lookalike-toggle"
          aria-expanded={open}
          onClick={() => setOpen((value) => !value)}
        >
          {open ? (
            <ChevronDown size={13} strokeWidth={2} aria-hidden="true" />
          ) : (
            <ChevronRight size={13} strokeWidth={2} aria-hidden="true" />
          )}
          {open ? 'Show fewer' : `Show all ${group.agents.length.toLocaleString()}`}
        </button>
      </header>

      <div className="lookalike-agents">
        {agents.map((agent) => (
          <Link
            key={agent.tokenId.toString()}
            to="/agents/$slug/$id"
            params={{ slug: chain.slug, id: agent.tokenId.toString() }}
            className="chip"
          >
            {agent.agentName ?? `#${agent.tokenId.toString()}`}
          </Link>
        ))}
        {hiddenAgents > 0 ? (
          <button
            type="button"
            className="chip chip-more"
            aria-label={`Show the remaining ${hiddenAgents} agents`}
            onClick={() => setOpen(true)}
          >
            +{hiddenAgents} more
          </button>
        ) : null}
      </div>

      <div className="lookalike-reviewers">
        <span className="lookalike-label">Reviewers</span>
        {reviewers.map((reviewer) => (
          <Link
            key={reviewer}
            to="/reviewers/$slug/$address"
            params={{ slug: chain.slug, address: reviewer }}
            className="address-mark mono"
          >
            <AddressIdenticon address={reviewer} />
            {shortAddress(reviewer)}
          </Link>
        ))}
        {hiddenReviewers > 0 ? (
          <button
            type="button"
            className="lookalike-more-reviewers"
            aria-label={`Show the remaining ${hiddenReviewers} reviewers`}
            onClick={() => setOpen(true)}
          >
            +{hiddenReviewers} more
          </button>
        ) : null}
      </div>
    </li>
  );
}
