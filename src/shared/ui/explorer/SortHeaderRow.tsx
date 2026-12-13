import { Hint } from './Hint';
import { SortHeader } from './SortHeader';
import type { TableColumn } from './tableColumns';

type Props<T> = {
  columns: TableColumn<T>[];
  state: (key: string) => 'asc' | 'desc' | null;
  toggle: (key: string) => void;
};

export function SortHeaderRow<T>({ columns, state, toggle }: Props<T>) {
  return (
    <tr>
      {columns.map((column) => {
        if (column.value === undefined || column.static) {
          const head = (
            <th key={column.key} className={column.numeric ? 'num' : undefined}>
              {column.label}
            </th>
          );

          return column.hint ? (
            <Hint key={column.key} text={column.hint} plain>
              {head}
            </Hint>
          ) : (
            head
          );
        }

        return (
          <SortHeader
            key={column.key}
            label={column.label}
            numeric={column.numeric}
            text={column.hint}
            active={state(column.key)}
            onSort={() => toggle(column.key)}
          />
        );
      })}
    </tr>
  );
}
