import { useMemo } from 'react';
import { Hint } from '../explorer/Hint';
import { hashText } from './hash';

type Props = {
  chainId?: number | undefined;
  name?: string | undefined;
  size?: number | undefined;
};

type Mark = {
  file: string;
  label: string;
};

/**
 * Officially supplied chain logos, served from /chains. Testnets reuse the
 * parent logo; the testnet context is carried by the surrounding label.
 */
const LOGO_ROWS = [
  [1, 'ethereum.svg', 'Ethereum'],
  [10, 'optimism.svg', 'Optimism'],
  [56, 'bsc.svg', 'BSC'],
  [137, 'polygon.svg', 'Polygon'],
  [143, 'monad.svg', 'Monad'],
  [5000, 'mantle.svg', 'Mantle'],
  [8453, 'base.svg', 'Base'],
  [42161, 'arbitrum.svg', 'Arbitrum'],
  // Testnets
  [11155111, 'ethereum.svg', 'Ethereum Sepolia'],
  [84532, 'base.svg', 'Base Sepolia'],
  [421614, 'arbitrum.svg', 'Arbitrum Sepolia'],
  [5003, 'mantle.svg', 'Mantle Sepolia'],
] satisfies ReadonlyArray<readonly [number, string, string]>;

const LOGOS = new Map<number, Mark>(
  LOGO_ROWS.map(([chainId, file, label]) => [chainId, { file, label }])
);

const NAMED: Array<{ needle: string; file: string }> = [
  { needle: 'ethereum', file: 'ethereum.svg' },
  { needle: 'optimism', file: 'optimism.svg' },
  { needle: 'arbitrum', file: 'arbitrum.svg' },
  { needle: 'polygon', file: 'polygon.svg' },
  { needle: 'base', file: 'base.svg' },
  { needle: 'bsc', file: 'bsc.svg' },
  { needle: 'monad', file: 'monad.svg' },
  { needle: 'mantle', file: 'mantle.svg' },
];

function resolveLogo(chainId: number | undefined, name: string | undefined): string | undefined {
  if (chainId !== undefined) {
    const known = LOGOS.get(chainId);

    if (known) return known.file;
  }

  const lower = (name ?? '').toLowerCase();

  for (const entry of NAMED) {
    if (lower.includes(entry.needle)) return entry.file;
  }

  return undefined;
}

export function ChainIcon({ chainId, name, size = 16 }: Props) {
  const file = useMemo(() => resolveLogo(chainId, name), [chainId, name]);
  const known = chainId === undefined ? undefined : LOGOS.get(chainId);
  const label = known?.label ?? name ?? 'Chain';
  const hue = ((chainId ?? hashText(name || 'chain')) * 47) % 360;

  if (!file) {
    return (
      <Hint text={label} plain>
        <span
          className="chain-icon chain-icon-fallback"
          style={{ width: size, height: size, background: `hsl(${hue} 62% 42%)` }}
          aria-hidden="true"
        >
          {label.trim().charAt(0).toUpperCase() || '?'}
        </span>
      </Hint>
    );
  }

  return (
    <Hint text={label} plain>
      <span className="chain-icon" style={{ width: size, height: size }} aria-hidden="true">
        <img src={`/chains/${file}`} alt="" loading="lazy" decoding="async" />
      </span>
    </Hint>
  );
}
