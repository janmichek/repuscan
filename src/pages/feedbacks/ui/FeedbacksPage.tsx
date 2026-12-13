import { MessageSquareText } from 'lucide-react';
import { useFeedbacks, useScope } from '../../../shared/lib/explorer';
import { PageHeader, PAGE_SIZE_OPTIONS, Pagination, useTable } from '../../../shared/ui';
import { FeedbacksContent } from './FeedbacksContent';
import { FeedbacksStatus } from './FeedbacksStatus';
import { feedbackColumns, feedbackFacts, feedbackNote } from './feedbacksFacts';
import { useFeedbackOpen } from './useFeedbackOpen';
import { useFeedbackSearch } from './useFeedbackSearch';

export function FeedbacksPage() {
  const { slug, page, pageSize, sort, order, goPage, goPageSize, sortState, toggle } =
    useFeedbackSearch();

  const scope = useScope(slug);
  const list = useFeedbacks(scope, { page, pageSize, sort, order });
  const indexMode = list.source === 'index';
  const open = useFeedbackOpen(slug);

  const facts = feedbackFacts({
    items: list.items,
    loaded: list.loaded,
    sampled: list.sampled,
    total: list.total,
    agents: list.agents,
    reviewers: list.reviewers,
  });

  const note = feedbackNote(list.since, list.source === 'live');
  const columns = feedbackColumns(scope.all);
  const local = useTable(list.items, columns);

  return (
    <>
      <PageHeader
        title="Feedbacks"
        description="Every review left, one row per feedback."
        icon={MessageSquareText}
        facts={facts}
        note={note}
        loading={list.loading && !list.loaded}
      />
      <FeedbacksStatus
        failed={list.failed}
        loaded={list.loaded}
        sampled={list.sampled}
        stale={list.stale}
        staleSeconds={list.staleSeconds}
      />
      <div className="table-zone">
        <FeedbacksContent
          all={scope.all}
          columns={columns}
          error={list.error}
          load={list.load}
          loaded={list.loaded}
          onOpen={open}
          rows={indexMode ? list.items : local.sorted}
          slug={slug}
          sortState={indexMode ? sortState : local.state}
          toggle={indexMode ? toggle : local.toggle}
        />
        {indexMode && list.loaded ? (
          <Pagination
            page={page}
            pageSize={pageSize}
            total={list.total}
            hasMore={list.hasMore}
            loading={list.loading}
            onPage={goPage}
            pageSizeOptions={PAGE_SIZE_OPTIONS}
            onPageSize={goPageSize}
          />
        ) : null}
      </div>
    </>
  );
}
