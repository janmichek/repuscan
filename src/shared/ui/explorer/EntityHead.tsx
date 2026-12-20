import type { ReactNode } from 'react';

type Props = {
  /** Avatar, identicon or chain mark shown left of the title. */
  mark?: ReactNode;
  /** Small label above the title, e.g. the entity kind. */
  kicker?: ReactNode;
  title: ReactNode;
  /** Stable identifier under the title: chain id, token id or full address. */
  subtitle?: ReactNode;
  /** Chips, stars and links that belong under the identifier. */
  meta?: ReactNode;
  /** Page-level actions, aligned top-right. */
  actions?: ReactNode;
  children?: ReactNode;
};

export function EntityHead({ mark, kicker, title, subtitle, meta, actions, children }: Props) {
  return (
    <header className="entity-head">
      {mark ? <div className="entity-head-mark">{mark}</div> : null}
      <div className="entity-head-body">
        {kicker ? <p className="entity-head-kicker">{kicker}</p> : null}
        <h1>{title}</h1>
        {subtitle || meta ? (
          <div className="entity-head-sub-row">
            {subtitle ? <p className="entity-head-sub">{subtitle}</p> : null}
            {meta ? <div className="meta">{meta}</div> : null}
          </div>
        ) : null}
        {children ? <div className="entity-head-extra">{children}</div> : null}
      </div>
      {actions ? <div className="entity-head-actions">{actions}</div> : null}
    </header>
  );
}
