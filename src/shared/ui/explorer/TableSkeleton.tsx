import { BrandLoader } from './BrandLoader';

type Props = {
  label: string;
  headers: string[];
  numeric?: string[];
  tableClassName?: string | undefined;
};

export function TableSkeleton({ label, headers, numeric = [], tableClassName }: Props) {
  return (
    <div className="table-wrap" aria-busy="true">
      <table className={tableClassName} aria-hidden="true">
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
