import type { ReactNode } from 'react';
import type { ChainInfo, Feedback } from '../../../shared/lib/explorer';
import type { AgentDetail } from '../../../shared/lib/explorer';
import type { useFeedbackDetail } from '../../../shared/lib/explorer';
import { ChainName, EmptyState, ErrorState, Skeleton } from '../../../shared/ui';

type Query = ReturnType<typeof useFeedbackDetail>['agentQuery'];

function errorState(query: Query): ReactNode {
  if (!query.error) return undefined;

  return (
    <ErrorState
      message={`Could not load feedback: ${query.error}`}
      onRetry={() => query.reload()}
    />
  );
}

const SUMMARY_SKELETON_ROWS = [
  ['5em', '15em'],
  ['5.5em', '10em'],
  ['4em', '8em'],
  ['6em', '10em'],
  ['7em', '12em'],
  ['7.5em', '9em'],
] as const;

function loadingState(): ReactNode {
  return (
    <section className="feedback-detail-loading" aria-busy="true" aria-live="polite">
      <span className="sr-only">Loading feedback</span>
      <div className="entity-head">
        <div className="entity-head-body">
          <div className="skeleton-stack">
            <Skeleton width="11em" height="2.4em" />
            <Skeleton width="8em" height="1em" />
          </div>
        </div>
      </div>
      <section className="panel tab-panel feedback-detail-summary" aria-hidden="true">
        <div className="identity-list">
          {SUMMARY_SKELETON_ROWS.map(([labelWidth, valueWidth]) => (
            <div key={labelWidth} className="identity-row">
              <Skeleton width={labelWidth} height="12px" />
              <Skeleton width={valueWidth} height="15px" />
            </div>
          ))}
        </div>
      </section>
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
