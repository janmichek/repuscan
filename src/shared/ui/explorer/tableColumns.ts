import { useSort, type SortColumn, type SortDir } from '../../lib/explorer/hooks/useSort';

type TableValue = string | number | bigint | null | undefined;

/** One table column: its heading, its sort reader, and how it is read. */
export type TableColumn<T> = {
  key: string;
  label: string;
  value?: (row: T) => TableValue;
  numeric?: boolean;
  defaultDir?: SortDir;
  tiebreak?: (row: T) => TableValue;
  hint?: string;
  static?: boolean;
};

function sortableColumn<T>(
  column: TableColumn<T>
): column is TableColumn<T> & { value: (row: T) => TableValue } {
  return column.static !== true && column.value !== undefined;
}

/** The single list a table's heading, body order and skeleton all read. */
export function useTable<T>(rows: T[], columns: TableColumn<T>[]) {
  const sortColumns: SortColumn<T>[] = [];

  for (const column of columns) {
    if (!sortableColumn(column)) continue;

    const sort: SortColumn<T> = { key: column.key, value: column.value };

    if (column.numeric) sort.numeric = true;

    if (column.defaultDir) sort.defaultDir = column.defaultDir;

    if (column.tiebreak) sort.tiebreak = column.tiebreak;

    sortColumns.push(sort);
  }

  return { ...useSort(rows, sortColumns), columns };
}

export function columnLabels<T>(columns: TableColumn<T>[]): string[] {
  return columns.map((column) => column.label);
}

export function numericLabels<T>(columns: TableColumn<T>[]): string[] {
  return columns.flatMap((column) => (column.numeric ? [column.label] : []));
}
