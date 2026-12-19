import type { ReactNode } from 'react';
import type { DocsAnchor } from '../../lib/explorer/data/docsAnchors';

export type TileMeter =
  | { kind: 'gauge'; value: number | null; band?: [number, number] | null }
  | { kind: 'steps'; filled: number; total: number }
  | { kind: 'severity'; level: number; max: number };

type TileBase = {
  label: string;
  value: string;
  hint?: ReactNode;
  tone?: 'main' | 'good' | 'warn' | 'bad' | 'quiet' | undefined;
  word?: boolean | undefined;
  loading?: boolean | undefined;
  meter?: TileMeter | undefined;
};

/** A titled tile shows Docs “More”, so it must name its docs anchor. */
export type Tile =
  | (TileBase & { title: string; docs: DocsAnchor })
  | (TileBase & { title?: undefined; docs?: never });
