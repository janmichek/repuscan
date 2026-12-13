import { addressExplorerUrl } from '../../../shared/lib/explorer';
import type { ChainInfo } from '../../../shared/lib/explorer';
import { ChainIcon, EntityHead } from '../../../shared/ui';

export function NetworkHead({ chain }: { chain: ChainInfo }) {
  return (
    <EntityHead
      mark={<ChainIcon chainId={chain.chainId} name={chain.name} size={64} />}
      title={chain.name}
      subtitle={`chain ${chain.chainId}`}
      meta={
        <>
          <span className="chip">feedback health</span>
          <a
            href={addressExplorerUrl(chain, chain.identity)}
            target="_blank"
            rel="noopener noreferrer"
          >
            Registry ↗
          </a>
        </>
      }
    />
  );
}
