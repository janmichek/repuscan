import { useNavigate, useParams, useSearch } from '@tanstack/react-router';
import { nextFeedbackSort, parseFeedbackOrder, parseFeedbackSort } from './feedbacksSearch';

const DEFAULT_PAGE_SIZE = 25;

/** The feedback list lives in the URL: page, size, sort column and direction. */
export function useFeedbackSearch() {
  const { slug } = useParams({ from: '/feedbacks/$slug' });
  const search = useSearch({ from: '/feedbacks/$slug' });
  const navigate = useNavigate();
  const page = search.page ?? 0;
  const pageSize = search.pageSize ?? DEFAULT_PAGE_SIZE;
  const sort = parseFeedbackSort(search.sort);
  const order = parseFeedbackOrder(sort, search.order);

  function goPage(next: number) {
    void navigate({
      to: '/feedbacks/$slug',
      params: { slug },
      search: (prev) => ({ ...prev, page: next }),
    });
  }

  function goPageSize(next: number) {
    void navigate({
      to: '/feedbacks/$slug',
      params: { slug },
      search: (prev) => ({ ...prev, page: 0, pageSize: next }),
    });
  }

  function sortState(key: string): 'asc' | 'desc' | null {
    return sort === key ? order : null;
  }

  function toggle(key: string) {
    const next = nextFeedbackSort(sort, order, key);

    if (!next) return;

    void navigate({
      to: '/feedbacks/$slug',
      params: { slug },
      search: (prev) => ({ ...prev, page: 0, sort: next.sort, order: next.order }),
    });
  }

  return { slug, page, pageSize, sort, order, goPage, goPageSize, sortState, toggle };
}
