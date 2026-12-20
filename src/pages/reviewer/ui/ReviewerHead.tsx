import {
  addressExplorerUrl,
  shortAddress,
  useDocumentTitle,
  type ChainInfo,
} from '../../../shared/lib/explorer';
import { AddressIdenticon, EntityHead, StarButton } from '../../../shared/ui';

type Props = { chain: ChainInfo; address: string };

export function ReviewerHead({ chain, address }: Props) {
  const label = shortAddress(address);
  useDocumentTitle(`Reviewer ${label} · ${chain.name}`);

  return (
    <EntityHead
      kicker="Reviewer"
      mark={<AddressIdenticon address={address} size={64} />}
      title={<span className="mono">{address}</span>}
      actions={
        <>
          <StarButton kind="reviewer" chainId={chain.chainId} id={address} label={label} />
          <a href={addressExplorerUrl(chain, address)} target="_blank" rel="noopener noreferrer">
            Explorer ↗
          </a>
        </>
      }
    />
  );
}
