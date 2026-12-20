import {
  addressExplorerUrl,
  shortAddress,
  useDocumentTitle,
  type ChainInfo,
} from '../../../shared/lib/explorer';
import { AddressIdenticon, EntityHead, StarButton } from '../../../shared/ui';

type Props = {
  address: string;
  /** Absent on the cross-chain `all` owner view. */
  chain?: ChainInfo | undefined;
};

export function OwnerHead({ address, chain }: Props) {
  const label = shortAddress(address);
  useDocumentTitle(`Owner ${label} · ${chain ? chain.name : 'All networks'}`);

  return (
    <EntityHead
      mark={<AddressIdenticon address={address} size={64} />}
      title="Owner"
      subtitle={address}
      actions={
        chain ? (
          <>
            <StarButton kind="owner" chainId={chain.chainId} id={address} label={label} />
            <a href={addressExplorerUrl(chain, address)} target="_blank" rel="noopener noreferrer">
              Explorer ↗
            </a>
          </>
        ) : undefined
      }
    />
  );
}
