import { addressExplorerUrl, shortAddress, type ChainInfo } from '../../../shared/lib/explorer';
import { AddressIdenticon, EntityHead, StarButton } from '../../../shared/ui';

type Props = { chain: ChainInfo; address: string };

export function ReviewerHead({ chain, address }: Props) {
  return (
    <EntityHead
      mark={<AddressIdenticon address={address} size={64} />}
      title="Reviewer"
      subtitle={address}
      meta={
        <>
          <a href={addressExplorerUrl(chain, address)} target="_blank" rel="noopener noreferrer">
            Explorer ↗
          </a>
          <StarButton
            kind="reviewer"
            chainId={chain.chainId}
            id={address}
            label={shortAddress(address)}
          />
        </>
      }
    />
  );
}
