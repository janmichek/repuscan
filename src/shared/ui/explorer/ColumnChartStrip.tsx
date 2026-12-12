import type { Column } from '../../lib/explorer/data/chartData';

type Props = {
  columns: Column[];
  max: number;
  colors: Record<string, string | undefined>;
  markerLeft: number | undefined;
};

export function ColumnChartStrip({ columns, max, colors, markerLeft }: Props) {
  return (
    <div className="chart-strip">
      {markerLeft !== undefined ? (
        <span className="chart-strip-marker" style={{ left: `${markerLeft}%` }} />
      ) : null}
      {columns.map((column, index) => {
        const total = column.segments.reduce((sum, segment) => sum + segment.value, 0);
        const barHeight = total === 0 ? 0 : Math.max(8, (total / max) * 100);
        const visible = column.segments.filter((segment) => segment.value > 0);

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
              {visible.map((segment) => (
                <span
                  key={segment.key}
                  className="chart-strip-seg"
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
