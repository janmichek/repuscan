import { useMemo } from 'react';
import { ColumnChart } from '../../../shared/ui';
import { COUNT_SERIES, WEIGHT_SERIES } from '../../../shared/ui';
import { valueHistogram, volumeColumns } from '../../../shared/lib/explorer';
import type { NetworkStats, VolumeBucket } from '../../../shared/lib/explorer';

const VOLUME_SERIES = [
  { key: 'clean', label: 'live', color: COUNT_SERIES[0]?.color ?? 'var(--cyan-400)' },
  { key: 'revoked', label: 'revoked', color: WEIGHT_SERIES[3]?.color ?? 'var(--cyan-600)' },
];

export function NetworkCharts({ volume, stats }: { volume: VolumeBucket[]; stats: NetworkStats }) {
  const columns = useMemo(() => volumeColumns(volume), [volume]);
  const distribution = useMemo(() => valueHistogram(stats.ratingValues), [stats.ratingValues]);

  return (
    <div className="chart-grid">
      <ColumnChart title="Feedback volume" columns={columns} series={VOLUME_SERIES} />
      <ColumnChart
        title="Rating values, normalised"
        columns={distribution}
        series={COUNT_SERIES}
        marker={stats.average !== null ? { at: stats.average, label: 'network avg' } : undefined}
      />
    </div>
  );
}
