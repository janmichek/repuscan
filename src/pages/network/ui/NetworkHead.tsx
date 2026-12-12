import { addressExplorerUrl } from '../../../shared/lib/explorer';
import type { ChainInfo } from '../../../shared/lib/explorer';
import { ChainIcon, EntityHead } from '../../../shared/ui';
import { NetworkPicker } from '../../../features/network-picker';

export function NetworkHead({ chain, slug }: { chain: ChainInfo; slug: string }) {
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
    >
      <div className="scope-pick">
        <NetworkPicker routeName="network" slug={slug} allowAll={false} />
      </div>
    </EntityHead>
  );
}
