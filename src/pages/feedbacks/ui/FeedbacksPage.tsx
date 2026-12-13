import { useParams } from '@tanstack/react-router';
import { MessageSquareText } from 'lucide-react';
import { useFeedRows, useScope } from '../../../shared/lib/explorer';
import { PageHeader, useTable } from '../../../shared/ui';
import { FeedbacksContent } from './FeedbacksContent';
import { FeedbacksStatus } from './FeedbacksStatus';
import { feedbackColumns, feedbackFacts, feedbackNote } from './feedbacksFacts';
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
  const columns = feedbackColumns(scope.all);
  const rows = useTable(items, columns);

  return (
    <>
      <PageHeader
        title="Feedbacks"
        description="Every review left on the newest agents, one row per feedback."
        icon={MessageSquareText}
        facts={facts}
        note={note}
        loading={loading && !loaded}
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
        columns={columns}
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
