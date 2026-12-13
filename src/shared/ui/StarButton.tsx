import type { MouseEvent } from 'react';
import { toggleStar, useIsStarred, useWallet, type StarKind } from '../lib/explorer';
import { Hint } from './explorer/Hint';

type Props = {
  kind: StarKind;
  chainId: number;
  id: string | bigint;
  label: string;
  image?: string | undefined;
  variant?: 'icon' | 'label' | undefined;
};

function titleFor(on: boolean, label: string): string {
  return on ? `Remove ${label} from starred` : `Star ${label}`;
}

function shortTitle(on: boolean): string {
  return on ? 'Remove from starred' : 'Star';
}

function starClass(on: boolean): string {
  return on ? 'star-icon-btn on' : 'star-icon-btn';
}

function starLabelClass(on: boolean): string {
  return on ? 'filter-toggle star-toggle on' : 'filter-toggle star-toggle';
}

function isSignedIn(status: string, address: string | undefined): boolean {
  return status === 'connected' && address !== undefined;
}

export function StarButton({ kind, chainId, id, label, image, variant = 'label' }: Props) {
  const on = useIsStarred(kind, chainId, id);
  const wallet = useWallet();
  const signedIn = isSignedIn(wallet.status, wallet.address);

  if (!signedIn) return null;

  const tip = shortTitle(on);

  function onToggle(event: MouseEvent<HTMLButtonElement>) {
    event.stopPropagation();
    event.preventDefault();

    if (image) toggleStar({ kind, chainId, id, label, image });
    else toggleStar({ kind, chainId, id, label });
  }

  const icon = (
    <Hint text={tip} plain>
      <button
        type="button"
        className={starClass(on)}
        aria-pressed={on}
        aria-label={titleFor(on, label)}
        onClick={onToggle}
      >
        ★
      </button>
    </Hint>
  );

  const text = (
    <Hint text={tip} plain>
      <button
        type="button"
        className={starLabelClass(on)}
        aria-pressed={on}
        aria-label={titleFor(on, label)}
        onClick={onToggle}
      >
        <span aria-hidden="true">{on ? '★' : '☆'}</span> {on ? 'Starred' : 'Star'}
      </button>
    </Hint>
  );

  return variant === 'icon' ? icon : text;
}
