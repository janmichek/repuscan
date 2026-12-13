import { shortAddress, toggleStar, useIsStarred, useWallet, type StarKind } from '../lib/explorer';

type Props = {
  address: string;
  chainId: number;
  chainName: string;
  kind: StarKind;
  roleLabel: string;
};

export function AddressEntityHead({ address, chainId, chainName, kind, roleLabel }: Props) {
  const wallet = useWallet();
  const on = useIsStarred(kind, chainId, address);
  const signedIn = wallet.status === 'connected' && wallet.address !== undefined;

  return (
    <div className="page-head">
      <h1 className="mono">{shortAddress(address)}</h1>
      <p className="meta">
        {roleLabel} on {chainName}
        {signedIn ? (
          <button
            type="button"
            className={on ? 'filter-toggle on' : 'filter-toggle'}
            aria-pressed={on}
            onClick={() => toggleStar({ kind, chainId, id: address, label: shortAddress(address) })}
          >
            {on ? '★ Starred' : '☆ Star'}
          </button>
        ) : null}
      </p>
    </div>
  );
}
