import { formatDate } from '../../lib/explorer';

type Props = {
  year: number | undefined;
  total: number;
  activeDays: number;
  recent30: number;
  lastAt: number | undefined;
};

export function ActivityGridFacts({ year, total, activeDays, recent30, lastAt }: Props) {
  return (
    <dl className="activity-facts">
      <div>
        <dt>Feedback in {year}</dt>
        <dd>{total}</dd>
      </div>
      <div>
        <dt>Active days</dt>
        <dd>{activeDays}</dd>
      </div>
      <div>
        <dt>Last 30 days</dt>
        <dd>{recent30}</dd>
      </div>
      <div>
        <dt>Last feedback</dt>
        <dd>{lastAt === undefined ? '—' : formatDate(lastAt)}</dd>
      </div>
    </dl>
  );
}
