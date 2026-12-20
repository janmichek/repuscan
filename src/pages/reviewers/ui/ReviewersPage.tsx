import { useNavigate, useParams, useSearch } from '@tanstack/react-router';
import { MessagesSquare } from 'lucide-react';
import { useReviewers, useScope, type ReviewerSummary } from '../../../shared/lib/explorer';
import { PageHeader, columnLabels, useTable } from '../../../shared/ui';
import { ReviewersContent } from './ReviewersContent';
import { ReviewersStatus } from './ReviewersStatus';
import { openReviewer } from './openReviewer';
import { reviewerColumns, reviewerFacts, reviewerStatusFacts } from './reviewerFacts';

const PAGE_SIZE = 25;

function directoryFacts(directory: ReturnType<typeof useReviewers>) {
  if (!directory.loaded) return [];

  return [
    ...reviewerStatusFacts({
      failed: directory.failed,
      loaded: directory.loaded,
      sampled: directory.sampled,
      stale: directory.stale,
      staleSeconds: directory.staleSeconds,
    }),
    ...reviewerFacts({
      reviewers: directory.items,
      rowCount: directory.reviews,
      total: directory.total,
      knownReviewers: directory.knownReviewers,
      sampled: directory.sampled,
    }),
  ];
}

export function ReviewersPage() {
  const { slug } = useParams({ from: '/reviewers/$slug' });
  const search = useSearch({ from: '/reviewers/$slug' });
  const page = search.page ?? 0;
  const pageSize = search.pageSize ?? PAGE_SIZE;
  const scope = useScope(slug);
  const directory = useReviewers(scope, page, pageSize);
  const navigate = useNavigate();
  const columns = reviewerColumns(scope.all);
  const rows = useTable(directory.items, columns);
  const facts = directoryFacts(directory);
  const headers = columnLabels(columns);

  function open(reviewer: ReviewerSummary, event?: { target: EventTarget | null }) {
    openReviewer(navigate, slug, reviewer, event);
  }

  function go(next: number) {
    void navigate({
      to: '/reviewers/$slug',
      params: { slug },
      search: (prev) => ({ ...prev, page: next }),
    });
  }

  function goSize(size: number) {
    void navigate({
      to: '/reviewers/$slug',
      params: { slug },
      search: (prev) => ({ ...prev, page: 0, pageSize: size }),
    });
  }

  return (
    <>
      <PageHeader
        title="Reviewers"
        description="Addresses that rated agents, with the flags the rules raise."
        icon={MessagesSquare}
        facts={facts}
        loading={directory.loading && !directory.loaded}
      />

      <ReviewersStatus
        loaded={directory.loaded}
        error={directory.error}
        headers={headers}
        indexError={directory.indexError}
        onRetry={() => void directory.load()}
        onRetryIndex={() => void directory.retryIndex()}
      />

      {!directory.error && directory.loaded ? (
        <ReviewersContent
          rows={rows.sorted}
          columns={columns}
          all={scope.all}
          page={page}
          pageSize={pageSize}
          hasMore={directory.hasMore}
          total={directory.total}
          loading={directory.loading}
          sortState={rows.state}
          onToggle={rows.toggle}
          onOpen={open}
          onPage={go}
          onPageSize={goSize}
        />
      ) : null}
    </>
  );
}
