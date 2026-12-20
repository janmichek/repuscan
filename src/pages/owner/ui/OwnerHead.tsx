import {
  addressExplorerUrl,
  shortAddress,
  useDocumentTitle,
  type ChainInfo,
} from '../../../shared/lib/explorer';
import { AddressIdenticon, EntityHead, StarButton } from '../../../shared/ui';

type Props = {
  address: string;
  chain: ChainInfo;
};

export function OwnerHead({ address, chain }: Props) {
  const label = shortAddress(address);
  useDocumentTitle(`Owner ${label} · ${chain.name}`);

  return (
    <EntityHead
      kicker="Owner"
      mark={<AddressIdenticon address={address} size={64} />}
      title={<span className="mono">{address}</span>}
      actions={
        <>
          <StarButton kind="owner" chainId={chain.chainId} id={address} label={label} />
          <a href={addressExplorerUrl(chain, address)} target="_blank" rel="noopener noreferrer">
            Explorer ↗
          </a>
        </>
      }
    />
  );
}
