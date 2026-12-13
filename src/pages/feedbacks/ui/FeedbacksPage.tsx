import { useParams } from '@tanstack/react-router';
import { MessageSquareText } from 'lucide-react';
import { chainById, useFeedRows, useScope, useSort } from '../../../shared/lib/explorer';
import type { FeedbackEvent } from '../../../shared/lib/explorer';
import { PageHeader } from '../../../shared/ui';
import { NetworkPicker } from '../../../features/network-picker';
import { FeedbacksContent } from './FeedbacksContent';
import { FeedbacksStatus } from './FeedbacksStatus';
import { feedbackFacts, feedbackNote } from './feedbacksFacts';
import { FeedbacksLoadNote } from './FeedbacksLoadNote';
import { useFeedbackOpen } from './useFeedbackOpen';

export function FeedbacksPage() {
  const { slug } = useParams({ from: '/feedbacks/$slug' });
  const scope = useScope(slug);

  const {
    rows: items,
    hasMore,
    since,
    loaded,
    failed,
    error,
    loading,
    load,
    stale,
    staleSeconds,
    sampled,
  } = useFeedRows(scope, {
    minRows: 100,
    maxSteps: 6,
  });

  const open = useFeedbackOpen(slug);
  const facts = feedbackFacts(items, loaded, sampled);
  const note = feedbackNote(since);

  const rows = useSort(items, [
    { key: 'agent', value: (row: FeedbackEvent) => row.agentName ?? `Agent #${row.tokenId}` },
    { key: 'network', value: (row) => chainById(row.chainId ?? 0)?.shortName ?? '' },
    { key: 'reviewer', value: (row) => row.client.toLowerCase() },
    { key: 'value', value: (row) => row.value, numeric: true },
    { key: 'when', value: (row) => row.createdAt, numeric: true },
  ]);

  return (
    <>
      <PageHeader
        title="Feedbacks"
        description="Every review left on the newest agents, one row per feedback."
        icon={MessageSquareText}
        facts={facts}
        note={note}
        loading={loading && !loaded}
        actions={<NetworkPicker routeName="feedbacks" slug={slug} />}
      />
      <FeedbacksStatus
        failed={failed}
        loaded={loaded}
        sampled={sampled}
        stale={stale}
        staleSeconds={staleSeconds}
      />
      <FeedbacksContent
        all={scope.all}
        error={error}
        load={load}
        loaded={loaded}
        onOpen={open}
        rows={rows.sorted}
        slug={slug}
        sortState={rows.state}
        toggle={rows.toggle}
      />
      {loaded ? <FeedbacksLoadNote hasMore={hasMore} loading={loading} load={load} /> : null}
    </>
  );
}
