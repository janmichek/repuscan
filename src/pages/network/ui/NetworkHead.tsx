import { addressExplorerUrl } from '../../../shared/lib/explorer';
import type { ChainInfo } from '../../../shared/lib/explorer';
import { ChainIcon, PageHeader } from '../../../shared/ui';

type Props = { chain: ChainInfo; indexed: boolean };

export function NetworkHead({ chain, indexed }: Props) {
  return (
    <PageHeader
      title={chain.name}
      description={`Every feedback row on this chain, ${indexed ? 'from the index' : 'read live'}.`}
      mark={<ChainIcon chainId={chain.chainId} name={chain.name} size={32} />}
      actions={
        <a
          href={addressExplorerUrl(chain, chain.identity)}
          target="_blank"
          rel="noopener noreferrer"
        >
          Registry
          <span className="ext-arrow" aria-hidden="true">
            {' '}
            ↗
          </span>
        </a>
      }
    />
  );
}
