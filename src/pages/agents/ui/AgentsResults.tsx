import { Link } from '@tanstack/react-router';
import { Bot, SearchX, WifiOff } from 'lucide-react';
import type { IndexedAgent, IndexedAgentPage } from '../../../shared/lib/explorer';
import type { Network } from '@shared/schemas';
import { EmptyState, TableSkeleton } from '../../../shared/ui';
import { AgentList } from './AgentList';
import { AgentsError } from './AgentsError';
import { AgentsPager } from './AgentsPager';

type Props = {
  error?: string | undefined;
  loading: boolean;
  pinned: IndexedAgent[];
  feed: IndexedAgent[];
  hasRows: boolean;
  unindexed: boolean;
  networkName?: string | undefined;
  q: string;
  rated: boolean;
  page: number;
  pageSize: number;
  sort: 'registered' | 'score' | 'feedback' | null;
  order: 'asc' | 'desc';
  slug: string;
  chainQuery: number | undefined;
  data?: IndexedAgentPage | undefined;
  chains: Map<number, Network>;
  live: boolean;
  liveRanking: boolean;
  registeredSort: 'asc' | 'desc' | null;
  scoreSort: 'asc' | 'desc' | null;
  feedbackSort: 'asc' | 'desc' | null;
  onSort: (next: 'registered' | 'score' | 'feedback') => void;
  onRetry: () => void;
};

export function AgentsResults(props: Props) {
  if (props.error) return <AgentsError error={props.error} onRetry={props.onRetry} />;

  if (props.loading) {
    return (
      <TableSkeleton
        label={props.liveRanking ? 'Ranking live feedback' : 'Loading agents'}
        headers={['Agent', 'ID', 'Chain', 'Services', 'Score', 'Feedback', 'Owner', 'Registered']}
        numeric={['ID', 'Feedback', 'Registered']}
      />
    );
  }

  if (!props.hasRows) {
    if (props.unindexed) {
      return (
        <EmptyState
          icon={WifiOff}
          title={
            props.networkName
              ? `${props.networkName} is not indexed yet`
              : 'No networks are indexed yet'
          }
          hint="Select a single network to read live from the chain."
        />
      );
    }

    if (props.q) {
      return (
        <EmptyState
          icon={SearchX}
          title={`No agent matches “${props.q}”`}
          hint="Try a name, a token id, or another network."
          action={
            <Link className="btn btn-primary" to="/agents/$slug" params={{ slug: props.slug }}>
              Clear search
            </Link>
          }
        />
      );
    }

    return (
      <EmptyState
        icon={Bot}
        title="No agents registered yet"
        hint="This registry has no ERC-8004 identity events in the current window."
      />
    );
  }

  return (
    <div className="table-zone">
      <AgentList
        pinned={props.pinned}
        feed={props.feed}
        chains={props.chains}
        live={props.live}
        registeredSort={props.registeredSort}
        scoreSort={props.scoreSort}
        feedbackSort={props.feedbackSort}
        onSort={props.onSort}
      />
      <AgentsPager
        rated={props.rated}
        page={props.page}
        pageSize={props.pageSize}
        hasMore={Boolean(props.data?.hasMore)}
        total={props.data?.total}
        sort={props.sort}
        slug={props.slug}
        q={props.q}
        chain={props.chainQuery}
        order={props.order}
      />
    </div>
  );
}
