import { addressExplorerUrl, shortAddress, type ChainInfo } from '../../../shared/lib/explorer';
import { AddressIdenticon, EntityHead, StarButton } from '../../../shared/ui';
import { OwnerCount } from './OwnerCount';

type Props = {
  address: string;
  chain: ChainInfo;
  owned: number | undefined;
  loading: boolean;
  dataPresent: boolean;
};

export function OwnerHead({ address, chain, owned, loading, dataPresent }: Props) {
  return (
    <EntityHead
      mark={<AddressIdenticon address={address} size={64} />}
      title="Owner"
      subtitle={address}
      meta={
        <>
          <OwnerCount owned={owned} loading={loading} dataPresent={dataPresent} />
          <a href={addressExplorerUrl(chain, address)} target="_blank" rel="noopener noreferrer">
            Explorer ↗
          </a>
          <StarButton
            kind="owner"
            chainId={chain.chainId}
            id={address}
            label={shortAddress(address)}
          />
        </>
      }
    />
  );
}
