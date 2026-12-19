import type { ReactNode } from 'react';

export type SummaryRow = {
  key: string;
  tone?: string | undefined;
  lead: ReactNode;
  text: ReactNode;
};

type Props = {
  title: ReactNode;
  ariaLabel: string;
  rows: SummaryRow[];
  empty?: ReactNode;
  footer?: ReactNode;
  className?: string | undefined;
};

export function SummaryCard({ title, ariaLabel, rows, empty, footer, className }: Props) {
  const name = className
    ? `panel tab-panel summary-panel ${className}`
    : 'panel tab-panel summary-panel';

  return (
    <section className={name}>
      <h3>{title}</h3>
      {rows.length > 0 ? (
        <ul className="summary-list" aria-label={ariaLabel}>
          {rows.map((row) => (
            <li key={row.key} className={row.tone ? `level-${row.tone}` : undefined}>
              <span className="summary-lead">{row.lead}</span>
              <span>{row.text}</span>
            </li>
          ))}
        </ul>
      ) : (
        empty
      )}
      {footer ? <div className="summary-footer">{footer}</div> : null}
    </section>
  );
}
