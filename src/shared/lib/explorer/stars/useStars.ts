import { useEffect, useSyncExternalStore } from 'react';
import { useWallet } from '../wallet/useWallet';
import {
  getStarCount,
  getStarred,
  isStarred,
  subscribeStars,
  syncStars,
  type Star,
  type StarKind,
} from './index';

export function useStarCount(): number {
  return useSyncExternalStore(subscribeStars, getStarCount, () => 0);
}

export function useStarred(): Star[] {
  return useSyncExternalStore(subscribeStars, getStarred, () => []);
}

export function useIsStarred(kind: StarKind, chainId: number, id: string | bigint): boolean {
  return useSyncExternalStore(
    subscribeStars,
    () => isStarred(kind, chainId, id),
    () => false
  );
}

/**
 * Keeps the star store on the connected wallet. Mounted once by the app layout,
 * so connecting, switching or disconnecting reloads the list for that address.
 */
export function useStarsSync(): void {
  const wallet = useWallet();
  const address = wallet.status === 'connected' ? wallet.address : undefined;

  useEffect(() => {
    void syncStars(address);
  }, [address]);
}
