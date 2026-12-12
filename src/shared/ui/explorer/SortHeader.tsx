import { ChevronDown, ChevronsUpDown, ChevronUp } from 'lucide-react';
import type { ReactNode } from 'react';
import { Hint } from './Hint';

type Props = {
  label: string;
  numeric?: boolean | undefined;
  active?: 'asc' | 'desc' | null;
  text?: string | undefined;
  disabled?: boolean | undefined;
  onSort: () => void;
};

function ariaSort(active: 'asc' | 'desc' | null | undefined): 'ascending' | 'descending' | 'none' {
  if (active === 'asc') return 'ascending';

  if (active === 'desc') return 'descending';

  return 'none';
}

function caret(active: 'asc' | 'desc' | null | undefined): ReactNode {
  if (active === 'asc') return <ChevronUp size={13} strokeWidth={2.25} aria-hidden="true" />;

  if (active === 'desc') return <ChevronDown size={13} strokeWidth={2.25} aria-hidden="true" />;

  return <ChevronsUpDown size={13} strokeWidth={2} aria-hidden="true" />;
}

export function SortHeader({ label, numeric, active, text, disabled, onSort }: Props) {
  const button = (
    <button
      type="button"
      className={`sort-trigger${active ? ' active' : ''}`}
      aria-label={`Sort by ${label}`}
      aria-disabled={disabled}
      onClick={disabled ? undefined : onSort}
    >
      {label}
      <span className="sort-caret">{caret(active)}</span>
    </button>
  );

  return (
    <th className={numeric ? 'num' : undefined} aria-sort={ariaSort(disabled ? null : active)}>
      {text ? (
        <Hint text={text} plain>
          {button}
        </Hint>
      ) : (
        button
      )}
    </th>
  );
}
