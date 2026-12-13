import { BrandLoader } from './BrandLoader';

type Props = { label: string; headers: string[]; numeric?: string[] };

export function TableSkeleton({ label, headers, numeric = [] }: Props) {
  return (
    <div className="table-wrap" aria-busy="true">
      <table aria-hidden="true">
        <thead>
          <tr>
            {headers.map((header) => (
              <th key={header} className={numeric.includes(header) ? 'num' : undefined}>
                {header}
              </th>
            ))}
          </tr>
        </thead>
      </table>
      <BrandLoader label={label} size={40} />
    </div>
  );
}
