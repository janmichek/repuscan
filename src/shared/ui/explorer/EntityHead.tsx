import type { ReactNode } from 'react';

type Props = {
  /** Avatar, identicon or chain mark shown left of the title. */
  mark?: ReactNode;
  title: ReactNode;
  /** Stable identifier under the title: chain id, token id or full address. */
  subtitle?: ReactNode;
  /** Chips, stars and links that belong under the identifier. */
  meta?: ReactNode;
  children?: ReactNode;
};

export function EntityHead({ mark, title, subtitle, meta, children }: Props) {
  return (
    <header className="entity-head">
      {mark ? <div className="entity-head-mark">{mark}</div> : null}
      <div className="entity-head-body">
        <h1>{title}</h1>
        {subtitle ? <p className="entity-head-sub mono">{subtitle}</p> : null}
        {meta ? <div className="meta">{meta}</div> : null}
        {children ? <div className="entity-head-extra">{children}</div> : null}
      </div>
    </header>
  );
}
