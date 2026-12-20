import type { ReactNode } from 'react';
import type { ChainInfo, Feedback } from '../../../shared/lib/explorer';
import type { AgentDetail } from '../../../shared/lib/explorer';
import type { useFeedbackDetail } from '../../../shared/lib/explorer';
import { ChainName, EmptyState, Skeleton } from '../../../shared/ui';

type Query = ReturnType<typeof useFeedbackDetail>['agentQuery'];

function errorState(query: Query): ReactNode {
  if (!query.error) return undefined;

  return (
    <section className="state">
      <p>Could not load feedback: {query.error}</p>
      <button type="button" onClick={() => query.reload()}>
        Retry
      </button>
    </section>
  );
}

function loadingState(): ReactNode {
  return (
    <section className="state" aria-busy="true" aria-live="polite">
      <span className="sr-only">Loading feedback</span>
      <div className="skeleton-stack">
        <Skeleton width="18em" height="1.35em" />
        <Skeleton width="28em" height="0.9em" />
        <Skeleton block width="92%" height="9em" />
      </div>
    </section>
  );
}

function missingAgent(chain: ChainInfo, id: string): ReactNode {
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
    />
  );
}

function missingFeedback(chain: ChainInfo, id: string, index: string): ReactNode {
  return (
    <EmptyState
      titleLevel={1}
      title={`Feedback #${index} not found`}
      hint={
        <>
          Agent #{id} has no matching feedback on{' '}
          <ChainName chainId={chain.chainId} name={chain.name} />. The link may be stale or point at
          another source.
        </>
      }
    />
  );
}

export function feedbackDetailFallback(args: {
  query: Query;
  chain: ChainInfo | undefined;
  agent: AgentDetail | null | undefined;
  row: Feedback | undefined;
  id: string;
  index: string;
}): ReactNode {
  const error = errorState(args.query);

  if (error) return error;

  if (args.query.loading || args.agent === undefined) return loadingState();

  if (!args.chain) return null;

  if (args.agent === null) return missingAgent(args.chain, args.id);

  if (!args.row) return missingFeedback(args.chain, args.id, args.index);

  return undefined;
}
