import type { Series } from './palette';

type Props = {
  marker?: { at: number; label: string } | undefined;
  series: Series[];
};

export function ColumnChartLegend({ marker, series }: Props) {
  if (!marker && series.length <= 1) return null;

  return (
    <div className="chart-legend">
      {marker ? <span className="legend-item marker-key">{marker.label}</span> : null}
      {series.length > 1
        ? series.map((item) => (
            <span key={item.key} className="legend-item">
              <span className="swatch" style={{ background: item.color }} />
              {item.label}
            </span>
          ))
        : null}
    </div>
  );
}
