import type { ReactNode } from 'react';
import { TableWrap } from './TableWrap';

type Props = {
  title: string;
  subtitle?: string;
  head: ReactNode;
  children: ReactNode;
  className?: string | undefined;
};

export function PanelTable({ title, subtitle, head, children, className }: Props) {
  const name = className ? `panel tab-panel ${className}` : 'panel tab-panel';

  return (
    <section className={name}>
      <h3>
        {title}
        {subtitle ? <small className="muted">{subtitle}</small> : null}
      </h3>
      <TableWrap>
        <table>
          <thead>{head}</thead>
          <tbody>{children}</tbody>
        </table>
      </TableWrap>
    </section>
  );
}
