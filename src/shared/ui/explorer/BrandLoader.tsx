import type { CSSProperties } from 'react';
import { BrandMark } from '../marks/BrandMark';

type Props = {
  size?: number;
  label?: string;
};

/** The app seal as the loading indicator; the star inside turns, the letter stays still. */
export function BrandLoader({ size = 34, label }: Props) {
  const style: CSSProperties & { '--brand-loader-size': string } = {
    '--brand-loader-size': `${size}px`,
  };

  return (
    <div className="brand-loader" role="status" aria-live="polite" style={style}>
      <span className="brand-loader-mark">
        <BrandMark size={size} decorative animated />
      </span>
      <span className={label ? 'brand-loader-label' : 'sr-only'}>{label ?? 'Loading'}</span>
    </div>
  );
}
