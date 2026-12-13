import type { ReactNode } from 'react';
import { TableWrap } from './TableWrap';

type Props = { title: string; subtitle?: string; head: ReactNode; children: ReactNode };

export function PanelTable({ title, subtitle, head, children }: Props) {
  return (
    <section className="panel">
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
