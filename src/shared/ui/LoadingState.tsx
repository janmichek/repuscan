import { BrandLoader } from './explorer/BrandLoader';

export function LoadingState({ label }: { label?: string }) {
  return <BrandLoader label={label ?? 'Loading'} size={28} />;
}
