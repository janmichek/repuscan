import type { Chain } from 'viem';
import {
  arbitrum,
  arbitrumSepolia,
  base,
  baseSepolia,
  bsc,
  mainnet,
  mantle,
  mantleSepoliaTestnet,
  monad,
  optimism,
  polygon,
  sepolia,
} from 'viem/chains';

/** viem chain object per catalog id, shared by the browser clients and the indexer. */
const VIEM_CHAINS = new Map<number, Chain>([
  [1, mainnet],
  [10, optimism],
  [56, bsc],
  [137, polygon],
  [143, monad],
  [5000, mantle],
  [5003, mantleSepoliaTestnet],
  [8453, base],
  [84532, baseSepolia],
  [42161, arbitrum],
  [421614, arbitrumSepolia],
  [11155111, sepolia],
]);

export function viemChainFor(chainId: number): Chain {
  const chain = VIEM_CHAINS.get(chainId);

  if (!chain) throw new Error(`No viem chain for ${chainId}`);

  return chain;
}
