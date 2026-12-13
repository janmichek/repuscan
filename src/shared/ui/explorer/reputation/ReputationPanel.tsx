import { useNavigate } from '@tanstack/react-router';
import { BookOpen, Gauge, GitCompareArrows, IdCard, MessageSquare, Users } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import type { ChainInfo } from '../../../lib/explorer';
import { formatDate } from '../../../lib/explorer';
import type { AgentDetail, RegistrationFile } from '../../../lib/explorer/data/types';
import type { TagScale } from '@shared/reputation';
import { EmptyState } from '../EmptyState';
import { FeedbackTab } from '../FeedbackTab';
import { StatTiles } from '../StatTiles';
import { TabBar, type Tab } from '../TabBar';
import { CompareTab } from './CompareTab';
import { MethodsTab } from './MethodsTab';
import { OverviewTab } from './OverviewTab';
import { ReviewerLink } from './ReviewerLink';
import { ReviewersTab } from './ReviewersTab';
import { useReputationView } from './useReputationView';

type Props = {
  agent: AgentDetail;
  chain: ChainInfo;
  file?: RegistrationFile | null | undefined;
  /** Agents the owner holds on this chain; null when the read failed. */
  ownerAgentCount?: number | null | undefined;
  tagScales?: Record<string, TagScale> | undefined;
  overviewTop?: ReactNode;
  identity: ReactNode;
};

type Ctx = {
  agent: AgentDetail;
  chain: ChainInfo;
  view: ReturnType<typeof useReputationView>;
  overviewTop: ReactNode;
  navigate: ReturnType<typeof useNavigate>;
};

function emptyTab(icon: LucideIcon, title: string, hint: string) {
  return <EmptyState compact icon={icon} title={title} hint={hint} />;
}

function overviewPanel({ agent, overviewTop, view }: Ctx) {
  if (agent.feedback.length === 0) {
    return emptyTab(Gauge, 'No feedback yet', 'Nothing to score until the first feedback row.');
  }

  return (
    <>
      {overviewTop}
      {agent.feedbackSince ? (
        <p className="muted note">
          Feedback dated back to {formatDate(agent.feedbackSince)} (log scan window).
        </p>
      ) : null}
      <StatTiles tiles={view.tiles} band />
      <OverviewTab
        feedback={agent.feedback}
        stats={view.stats}
        report={view.report}
        rep={view.rep}
      />
    </>
  );
}

function feedbackPanel({ agent, chain, view, navigate }: Ctx) {
  if (agent.feedback.length === 0) {
    return emptyTab(
      MessageSquare,
      'No feedback yet',
      'No wallet has left feedback for this agent.'
    );
  }

  const openDetail = (index: number) => {
    void navigate({
      to: '/agents/$slug/$id/feedback/$index',
      params: { slug: chain.slug, id: agent.tokenId.toString(), index: String(index) },
    });
  };

  return (
    <FeedbackTab
      agent={agent}
      chain={chain}
      stats={view.stats}
      renderReviewer={(address) => <ReviewerLink address={address} slug={chain.slug} />}
      onDetail={openDetail}
    />
  );
}

function reviewersPanel({ agent, chain, view }: Ctx) {
  if (agent.feedback.length === 0) {
    return emptyTab(Users, 'No reviewers yet', 'No wallet has reviewed this agent.');
  }

  return (
    <ReviewersTab agent={agent} chain={chain} stats={view.stats} rep={view.rep} self={view.self} />
  );
}

function methodsPanel({ agent, view }: Ctx) {
  if (agent.feedback.length === 0) {
    return emptyTab(BookOpen, 'No method run', 'The score methods need at least one feedback row.');
  }

  return <MethodsTab rep={view.rep} feedback={agent.feedback} />;
}

function comparePanel({ agent, chain, view }: Ctx) {
  if (agent.feedback.length === 0) {
    return emptyTab(
      GitCompareArrows,
      'Nothing to compare',
      'The comparison needs at least one feedback row.'
    );
  }

  return (
    <CompareTab
      chain={chain}
      tokenId={agent.tokenId}
      feedback={agent.feedback}
      raw={view.report.raw}
      trusted={view.rep.score}
      scan={view.scan.data}
      loading={view.scan.loading}
      error={view.scan.error}
    />
  );
}

function tabsFor(ctx: Ctx, identity: ReactNode): Tab[] {
  const reviewersTab: Tab = {
    id: 'reviewers',
    label: 'Reviewers',
    icon: Users,
    count: ctx.view.stats.reviewers.length,
    panel: reviewersPanel(ctx),
  };

  if (
    ctx.view.stats.signals.some(
      (signal) => signal.code === 'concentration' || signal.code === 'self'
    )
  ) {
    reviewersTab.tone = 'warn';
  }

  return [
    { id: 'overview', label: 'Overview', icon: Gauge, panel: overviewPanel(ctx) },
    {
      id: 'feedback',
      label: 'Feedback',
      icon: MessageSquare,
      count: ctx.agent.feedback.length,
      panel: feedbackPanel(ctx),
    },
    reviewersTab,
    { id: 'identity', label: 'Identity', icon: IdCard, panel: identity },
    { id: 'methods', label: 'Methods', icon: BookOpen, panel: methodsPanel(ctx) },
    {
      id: 'compare',
      label: 'vs 8004scan',
      icon: GitCompareArrows,
      panel: comparePanel(ctx),
    },
  ];
}

export function ReputationPanel({
  agent,
  chain,
  file,
  ownerAgentCount,
  tagScales,
  overviewTop,
  identity,
}: Props) {
  const view = useReputationView({ agent, chain, file, ownerAgentCount, tagScales });
  const navigate = useNavigate();

  return (
    <TabBar
      tabs={tabsFor({ agent, chain, view, overviewTop, navigate }, identity)}
      label="Agent views"
    />
  );
}
