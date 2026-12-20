import type { ReactNode } from 'react';
import { useTablePage } from '../../../shared/lib/explorer';
import {
  Pagination,
  PAGE_SIZE_OPTIONS,
  SortHeaderRow,
  type TableColumn,
  TableWrap,
} from '../../../shared/ui';

type Paged<T> = ReturnType<typeof useTablePage<T>>;

type Props<T> = {
  title: string;
  columns: TableColumn<T>[];
  sortState: (key: string) => 'asc' | 'desc' | null;
  onToggle: (key: string) => void;
  paged: Paged<T>;
  children: ReactNode;
};

/** Sorted, paged table shell shared by the reviewer tabs. */
export function ReviewerTablePanel<T>({
  title,
  columns,
  sortState,
  onToggle,
  paged,
  children,
}: Props<T>) {
  return (
    <div className="tab-sheet reviewer-table-sheet">
      <section className="panel tab-panel reviewer-table-panel">
        <h3>{title}</h3>
        <div className="table-zone">
          <TableWrap>
            <table>
              <thead>
                <SortHeaderRow columns={columns} state={sortState} toggle={onToggle} />
              </thead>
              <tbody>{children}</tbody>
            </table>
          </TableWrap>
          <Pagination
            page={paged.page}
            pageSize={paged.pageSize}
            total={paged.total}
            hasMore={paged.hasMore}
            onPage={paged.goPage}
            pageSizeOptions={PAGE_SIZE_OPTIONS}
            onPageSize={paged.setPageSize}
          />
        </div>
      </section>
    </div>
  );
}
