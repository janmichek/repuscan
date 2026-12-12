import type { Column } from '../../lib/explorer/data/chartData';

type Props = {
  columns: Column[];
  max: number;
  colors: Record<string, string | undefined>;
  marker?: { at: number; label: string } | undefined;
};

export function ColumnChartStrip({ columns, max, colors, marker }: Props) {
  const markerPct = marker ? Math.min(100, Math.max(0, (marker.at / max) * 100)) : undefined;

  return (
    <div className="chart-strip">
      {markerPct !== undefined ? (
        <span className="chart-strip-marker" style={{ bottom: `${markerPct}%` }}>
          <small>{marker?.label}</small>
        </span>
      ) : null}
      {columns.map((column, index) => {
        const total = column.segments.reduce((sum, segment) => sum + segment.value, 0);
        const barHeight = total === 0 ? 0 : Math.max(8, (total / max) * 100);

        const label =
          index === 0 ||
          index === columns.length - 1 ||
          index === Math.floor((columns.length - 1) / 2)
            ? column.label
            : undefined;

        return (
          <span key={column.label} className="chart-strip-col" title={column.title}>
            <span
              className="chart-strip-bar"
              style={{ height: `${barHeight}%`, opacity: total === 0 ? 0.18 : 1 }}
            >
              {column.segments
                .filter((segment) => segment.value > 0)
                .map((segment) => (
                  <span
                    key={segment.key}
                    style={{
                      flexGrow: segment.value,
                      background: colors[segment.key] ?? 'var(--chart-1)',
                    }}
                  />
                ))}
            </span>
            {label ? <small>{label}</small> : null}
          </span>
        );
      })}
    </div>
  );
}
