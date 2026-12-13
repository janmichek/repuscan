import { useNavigate } from '@tanstack/react-router';
import { PAGE_SIZE_OPTIONS, Pagination } from '../../../shared/ui';
import { ownerSearchFor, type OwnerOrder, type OwnerSort } from './ownerSearch';

type Props = {
  slug: string;
  address: string;
  page: number;
  pageSize: number;
  hasMore: boolean;
  total?: number | undefined;
  sort: OwnerSort | null;
  order: OwnerOrder;
};

export function OwnerPager(props: Props) {
  const navigate = useNavigate();

  function go(next: number, pageSize = props.pageSize) {
    void navigate({
      to: '/owners/$slug/$address',
      params: { slug: props.slug, address: props.address },
      search: ownerSearchFor({
        currentSort: props.sort,
        currentOrder: props.order,
        page: next,
        pageSize,
      }),
    });
  }

  return (
    <Pagination
      page={props.page}
      pageSize={props.pageSize}
      hasMore={props.hasMore}
      total={props.total}
      onPage={go}
      pageSizeOptions={PAGE_SIZE_OPTIONS}
      onPageSize={(size) => go(0, size)}
    />
  );
}
