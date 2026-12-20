import { ChevronDown, ChevronRight } from 'lucide-react';
import { useState } from 'react';
import { formatPercent } from '../../../shared/lib/explorer';
import type { ChainInfo, LookalikeGroup } from '../../../shared/lib/explorer';
import { LookalikeAgentLinks } from './LookalikeAgentLinks';
import { LookalikeReviewerLinks } from './LookalikeReviewerLinks';

const PREVIEW_AGENTS = 8;
const PREVIEW_REVIEWERS = 4;

type Props = {
  group: LookalikeGroup;
  chain: ChainInfo;
};

function reviewerCount(count: number): string {
  return `${count.toLocaleString()} shared reviewer${count === 1 ? '' : 's'}`;
}

function expandLabel(group: LookalikeGroup): string {
  if (group.agents.length > PREVIEW_AGENTS) {
    return `Show all ${group.agents.length.toLocaleString()}`;
  }

  return `Show all ${group.reviewers.length.toLocaleString()} reviewers`;
}

export function LookalikeGroupCard({ group, chain }: Props) {
  const [open, setOpen] = useState(false);
  const agents = open ? group.agents : group.agents.slice(0, PREVIEW_AGENTS);
  const reviewers = open ? group.reviewers : group.reviewers.slice(0, PREVIEW_REVIEWERS);
  const hasMoreAgents = group.agents.length > PREVIEW_AGENTS;
  const hasMoreReviewers = group.reviewers.length > PREVIEW_REVIEWERS;
  const canExpand = hasMoreAgents || hasMoreReviewers;
  const toggleLabel = open ? 'Show fewer' : expandLabel(group);

  return (
    <li className={`panel lookalike-group${open ? ' is-open' : ''}`}>
      <header className="lookalike-head">
        <div>
          <div className="lookalike-heading">
            <h4>{group.agents.length.toLocaleString()} agents</h4>
            <span className="lookalike-overlap">{formatPercent(group.similarity)} overlap</span>
          </div>
          <p className="muted lookalike-meta">{reviewerCount(group.reviewers.length)}</p>
        </div>
        {canExpand ? (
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
            {toggleLabel}
          </button>
        ) : null}
      </header>

      <div className="lookalike-body">
        <section className="lookalike-column" aria-label="Agents in this group">
          <span className="lookalike-label">Agents</span>
          <LookalikeAgentLinks
            agents={agents}
            chain={chain}
            hidden={group.agents.length - agents.length}
            onMore={() => setOpen(true)}
          />
        </section>

        <section className="lookalike-column" aria-label="Shared reviewers">
          <span className="lookalike-label">Shared reviewers</span>
          <LookalikeReviewerLinks
            reviewers={reviewers}
            slug={chain.slug}
            hidden={group.reviewers.length - reviewers.length}
            onMore={() => setOpen(true)}
          />
        </section>
      </div>
    </li>
  );
}
