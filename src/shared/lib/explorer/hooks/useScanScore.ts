import { fetchScanScore } from '../data/scan';
import { useAsync } from './useAsync';

/** The live 8004scan comparison value, kept outside the pure reputation view. */
export function useScanScore(chainId: number, tokenId: bigint) {
  return useAsync(() => fetchScanScore(chainId, tokenId), [chainId, tokenId]);
}
