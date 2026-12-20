import type { ChainInfo } from '../../lib/explorer';
import type { FeedbackStats } from '../../lib/explorer/data/feedbackStats';
import { buildReputationReport } from '../../lib/explorer/data/reputation/report';
import { evaluateTxDetail, type TxDetailFacts } from '../../lib/explorer/data/txChecks';
import type { AgentDetail } from '../../lib/explorer/data/types';
import { TxDetailBand } from './TxDetailBand';
import { TxDetailGroups } from './TxDetailGroups';
import { TxDetailSkeleton } from './TxDetailSkeleton';
import { txContext } from './txDetailView';

type FactsState = {
  data?: TxDetailFacts | null | undefined;
  error?: string | undefined;
  loading: boolean;
  reload: () => void;
};

type Props = {
  chain: ChainInfo;
  agent: AgentDetail;
  index?: number | undefined;
  stats?: FeedbackStats | undefined;
  facts: FactsState;
};

export function TxDetail({ chain, agent, index, stats, facts }: Props) {
  if (index === undefined || !stats) return null;

  const self = [agent.owner, agent.agentWallet].filter(
    (address): address is NonNullable<typeof address> => address != null
  );

  const rep = buildReputationReport(agent.feedback, { self });

  const view = facts.data
    ? evaluateTxDetail(facts.data, txContext({ chain, agent, stats, rep, index }))
    : undefined;

  return (
    <section className="tx-detail" aria-label="Tx detail">
      <div className="tx-detail-head">
        <h2>Tx detail</h2>
      </div>
      {facts.error ? (
        <p className="tx-detail-state">
          Could not load the tx detail: {facts.error}{' '}
          <button type="button" className="row-toggle" onClick={() => facts.reload()}>
            Retry
          </button>
        </p>
      ) : null}
      {!facts.error && (facts.loading || !view) ? <TxDetailSkeleton /> : null}
      {!facts.error && view ? (
        <>
          <TxDetailBand band={view.band} />
          <TxDetailGroups groups={view.groups} />
        </>
      ) : null}
    </section>
  );
}
