import { useMemo } from 'react';
import type { ReviewerActivity } from '../../../shared/api';
import { dailyColumns, valueHistogram } from '../../../shared/lib/explorer';
import { COUNT_SERIES, ColumnChart } from '../../../shared/ui';

type Props = { ratingValues: number[]; activity: ReviewerActivity[] };

export function ReviewerCharts({ ratingValues, activity }: Props) {
  const valueColumns = useMemo(() => valueHistogram(ratingValues), [ratingValues]);

  const timeColumns = useMemo(
    () =>
      dailyColumns(
        activity,
        (entry) => entry.day,
        () => 'count',
        ['count'],
        { count: 'feedback' }
      ),
    [activity]
  );

  return (
    <div className="chart-grid">
      <ColumnChart
        title="Ratings it gave, normalised"
        columns={valueColumns}
        series={COUNT_SERIES}
      />
      <ColumnChart title="Feedback over time" columns={timeColumns} series={COUNT_SERIES} />
    </div>
  );
}
