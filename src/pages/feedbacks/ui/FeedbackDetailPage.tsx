import { useEffect } from 'react';
import { useNavigate, useParams, useSearch } from '@tanstack/react-router';
import { loadTxFacts, sourceFor, useAsync, useFeedbackDetail } from '../../../shared/lib/explorer';
import type { AgentDetail, ChainInfo, Feedback } from '../../../shared/lib/explorer';
import { TxDetail } from '../../../shared/ui';
import { FeedbackDetailHeader } from './FeedbackDetailHeader';
import { FeedbackDetailSummary } from './FeedbackDetailSummary';
import { feedbackDetailFallback } from './feedbackDetailFallback';

type Detail = ReturnType<typeof useFeedbackDetail>;

type ReadyDetail = Detail & { chain: ChainInfo; agent: AgentDetail; row: Feedback };

async function loadFeedbackFacts(detail: Detail) {
  if (!detail.chain || !detail.agent || !detail.row || detail.rowIndex === undefined) return null;

  const { source, rpcClient } = await sourceFor(detail.chain);

  return loadTxFacts({
    chain: detail.chain,
    client: rpcClient,
    source,
    tokenId: detail.agent.tokenId,
    row: detail.row,
    feedback: detail.agent.feedback,
  });
}

function isReady(detail: Detail): detail is ReadyDetail {
  return Boolean(detail.chain && detail.agent && detail.row);
}

function agentImageOf(detail: ReadyDetail): string | undefined {
  return detail.file?.image ?? detail.agent.file?.image;
}

function useCanonicalFeedbackUrl(
  slug: string,
  id: string,
  client: string | undefined,
  rowIndex: number | undefined
) {
  const navigate = useNavigate();

  // The feed identifies a row by client + feedback index; the canonical URL uses
  // the agent's own position, so drop the query once the row is resolved.
  useEffect(() => {
    if (client === undefined || rowIndex === undefined) return;

    void navigate({
      to: '/feedbacks/$slug/$id/$index',
      params: { slug, id, index: String(rowIndex) },
      search: {},
      replace: true,
    });
  }, [client, id, navigate, rowIndex, slug]);
}

export function FeedbackDetailPage() {
  const { slug, id, index } = useParams({ from: '/feedbacks/$slug/$id/$index' });
  const { client } = useSearch({ from: '/feedbacks/$slug/$id/$index' });
  const detail = useFeedbackDetail(slug, id, index, client);
  const name = detail.file?.name ?? `Agent #${id}`;

  const facts = useAsync(
    () => loadFeedbackFacts(detail),
    [detail.chain?.chainId, detail.agent?.tokenId.toString(), detail.rowIndex]
  );

  useCanonicalFeedbackUrl(slug, id, client, detail.rowIndex);

  const fallback = feedbackDetailFallback({
    query: detail.agentQuery,
    chain: detail.chain,
    agent: detail.agent,
    row: detail.row,
    id,
    index,
  });

  if (fallback !== undefined) return fallback;

  if (!isReady(detail)) return null;

  return (
    <>
      <FeedbackDetailHeader
        name={name}
        chain={detail.chain}
        agent={detail.agent}
        row={detail.row}
        txHash={facts.data?.tx?.hash ?? detail.row.txHash}
      />
      <FeedbackDetailSummary
        slug={slug}
        agentId={id}
        agentName={name}
        agentImage={agentImageOf(detail)}
        chain={detail.chain}
        row={detail.row}
      />
      <TxDetail
        chain={detail.chain}
        agent={detail.agent}
        index={detail.rowIndex}
        stats={detail.stats}
        facts={facts}
      />
    </>
  );
}
