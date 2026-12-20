import { Hint } from './Hint';
import type { PageFact } from './PageHeaderTitle';

type Props = { facts: PageFact[]; note?: string | undefined; loading: boolean };

const SKELETON_WIDTHS = ['6em', '9em', '6.5em'];

function factsSkeleton() {
  return (
    <div className="page-header-facts" aria-hidden="true">
      {SKELETON_WIDTHS.map((width) => (
        <span key={width} className="page-fact page-fact-skeleton" style={{ width }} />
      ))}
    </div>
  );
}

export function PageHeaderFacts({ facts, note, loading }: Props) {
  return (
    <div className="page-header-foot">
      {loading ? factsSkeleton() : null}
      {!loading && facts.length > 0 ? (
        <ul className="page-header-facts">
          {facts.map((fact) => {
            const key = `${fact.value}:${fact.label}`;

            const item = (
              <li
                key={key}
                className={`page-fact${fact.tone ? ` tone-${fact.tone}` : ''}`}
                tabIndex={fact.hint ? 0 : undefined}
              >
                <b>{fact.value}</b> {fact.label}
              </li>
            );

            return fact.hint ? (
              <Hint key={key} text={fact.hint} plain>
                {item}
              </Hint>
            ) : (
              item
            );
          })}
        </ul>
      ) : null}
      {note ? <p className="page-header-note">{note}</p> : null}
    </div>
  );
}
