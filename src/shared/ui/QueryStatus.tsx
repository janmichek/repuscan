import { BrandLoader } from './explorer/BrandLoader';
import { EmptyState } from './explorer/EmptyState';

type Props = {
  loading: boolean;
  empty: boolean;
  loadingLabel: string;
  emptyLabel: string;
};

export function QueryStatus({ loading, empty, loadingLabel, emptyLabel }: Props) {
  if (loading)
    return (
      <section className="state">
        <BrandLoader label={loadingLabel} />
      </section>
    );

  if (empty) return <EmptyState title={emptyLabel} />;

  return null;
}
