import { addressExplorerUrl, shortAddress, txExplorerUrl } from '../../lib/explorer';
import type { ChainInfo } from '../../lib/explorer';
import type { TxDetailFacts } from '../../lib/explorer/data/txChecks';
import { AddressIdenticon } from '../marks/AddressIdenticon';

type Props = { chain: ChainInfo; facts: TxDetailFacts | undefined };

function txRows(chain: ChainInfo, facts: TxDetailFacts) {
  const tx = facts.tx;

  if (!tx) return null;

  return (
    <dl className="tx-detail-rows">
      <div>
        <dt>Transaction</dt>
        <dd>
          <a
            href={txExplorerUrl(chain, tx.hash)}
            target="_blank"
            rel="noopener noreferrer"
            className="mono"
          >
            {shortAddress(tx.hash)} ↗
          </a>
        </dd>
      </div>
      <div>
        <dt>Block</dt>
        <dd className="mono">{tx.blockNumber.toString()}</dd>
      </div>
      <div>
        <dt>Sent by</dt>
        <dd>
          <a
            href={addressExplorerUrl(chain, tx.from)}
            target="_blank"
            rel="noopener noreferrer"
            className="address-mark mono"
          >
            <AddressIdenticon address={tx.from} />
            {shortAddress(tx.from)}
          </a>
        </dd>
      </div>
    </dl>
  );
}

export function TxDetailHead({ chain, facts }: Props) {
  return (
    <div className="tx-detail-head">
      <h2>Tx detail</h2>
      {facts ? txRows(chain, facts) : null}
    </div>
  );
}
