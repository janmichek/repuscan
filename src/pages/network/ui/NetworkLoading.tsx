import { BrandLoader } from '../../../shared/ui';

export function NetworkLoading() {
  return (
    <div aria-busy="true" aria-live="polite">
      <BrandLoader label="Loading the latest feedback" />
    </div>
  );
}
