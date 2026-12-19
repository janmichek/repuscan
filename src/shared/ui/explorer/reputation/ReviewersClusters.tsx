import type { ChainInfo } from '../../../lib/explorer';
import { addressExplorerUrl } from '../../../lib/explorer';
import type { FunderCluster } from '../../../lib/explorer/data/funding';
import { shortAddress } from '../../../lib/explorer';
import { AddressIdenticon } from '../../marks/AddressIdenticon';
import { EmptyState } from '../EmptyState';
import { SeverityIcon } from '../SeverityIcon';

type Props = {
  clusters: FunderCluster[];
  chain: ChainInfo;
  fundingChecked: number;
  loading: boolean;
};

export function ReviewersClusters({ clusters, chain, fundingChecked, loading }: Props) {
  if (clusters.length > 0) {
    return (
      <section className="panel tab-panel funders-panel">
        <header className="funders-head">
          <h3>Shared funders</h3>
          <span className="section-label">
            {clusters.length} cluster{clusters.length === 1 ? '' : 's'}
          </span>
        </header>
        <ul className="funder-list">
          {clusters.map((cluster) => {
            const level = cluster.self ? 'high' : 'warn';
            const reviewers = cluster.reviewers.length;

            return (
              <li key={cluster.funder} className="funder-row" data-level={level}>
                <span className="funder-level">
                  <SeverityIcon level={level} />
                </span>
                <div className="funder-body">
                  <div className="funder-top">
                    <a
                      href={addressExplorerUrl(chain, cluster.funder)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="address-mark mono funder-address"
                    >
                      <AddressIdenticon address={cluster.funder} size={18} />
                      {shortAddress(cluster.funder)}
                    </a>
                    <span className="funder-tag">
                      {cluster.self ? 'Agent’s own address' : 'Shared funder'}
                    </span>
                  </div>
                  <p className="funder-summary">
                    First funded {reviewers} reviewer{reviewers === 1 ? '' : 's'}
                  </p>
                  <div className="funder-reviewers">
                    {cluster.reviewers.map((reviewer) => (
                      <span key={reviewer} className="funder-reviewer">
                        <AddressIdenticon address={reviewer} size={14} />
                        <span className="mono">{shortAddress(reviewer)}</span>
                      </span>
                    ))}
                  </div>
                  {chain.testnet && !cluster.self ? (
                    <p className="funder-note muted">
                      On testnets a faucet often funds many wallets — open the funder before
                      concluding.
                    </p>
                  ) : null}
                </div>
              </li>
            );
          })}
        </ul>
      </section>
    );
  }

  if (!loading && fundingChecked > 1) {
    return (
      <EmptyState
        compact
        title="No shared funder"
        hint={`No two of the ${fundingChecked} traced reviewers share a funder.`}
      />
    );
  }

  return null;
}
