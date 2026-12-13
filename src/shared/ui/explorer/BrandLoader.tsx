import type { CSSProperties } from 'react';
import { BrandMark } from '../marks/BrandMark';

type Props = {
  size?: number;
  label?: string;
};

/** The app seal as the loading indicator: a quiet pulse inside a spinning arc. */
export function BrandLoader({ size = 34, label }: Props) {
  const style: CSSProperties & { '--brand-loader-size': string } = {
    '--brand-loader-size': `${size}px`,
  };

  return (
    <div className="brand-loader" role="status" aria-live="polite" style={style}>
      <span className="brand-loader-mark">
        <BrandMark size={size} decorative />
        <span className="brand-loader-arc" aria-hidden="true" />
      </span>
      <span className={label ? 'brand-loader-label' : 'sr-only'}>{label ?? 'Loading'}</span>
    </div>
  );
}
