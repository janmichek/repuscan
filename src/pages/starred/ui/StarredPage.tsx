import { Link } from '@tanstack/react-router';
import { Star } from 'lucide-react';
import {
  ALL_NETWORKS,
  canConnectWallet,
  connectWallet,
  useStarred,
  useWallet,
  type StarKind,
} from '../../../shared/lib/explorer';
import { EmptyState } from '../../../shared/ui';
import { StarredGroup } from './StarredGroup';
import { useStarStats } from './useStarStats';

const GROUPS: { kind: StarKind; title: string }[] = [
  { kind: 'agent', title: 'Agents' },
  { kind: 'owner', title: 'Owners' },
  { kind: 'reviewer', title: 'Reviewers' },
];

export function StarredPage() {
  const starred = useStarred();
  const stats = useStarStats(starred);
  const wallet = useWallet();
  const signedIn = wallet.status === 'connected' && wallet.address !== undefined;

  if (!signedIn) {
    return (
      <>
        <div className="page-head">
          <h1>Starred</h1>
          <p className="meta">Saved to the wallet you connect.</p>
        </div>
        <EmptyState
          icon={Star}
          title="Sign in to see your stars"
          hint={
            canConnectWallet()
              ? 'Connect the wallet that saved them; each address keeps its own list.'
              : 'No browser wallet detected. Install MetaMask, Rabby or another EIP-1193 wallet, then reload this page.'
          }
          action={
            canConnectWallet() ? (
              <button
                type="button"
                className="btn btn-primary"
                disabled={wallet.status === 'connecting'}
                onClick={() => {
                  void connectWallet();
                }}
              >
                {wallet.status === 'connecting' ? 'Connecting…' : 'Connect wallet'}
              </button>
            ) : null
          }
        />
      </>
    );
  }

  return (
    <>
      <div className="page-head">
        <h1>
          Starred <small>{starred.length} starred</small>
        </h1>
        <p className="meta">Saved to the connected wallet.</p>
      </div>

      {starred.length === 0 ? (
        <EmptyState
          icon={Star}
          title="Nothing starred yet"
          hint="Use “Star” on an agent, owner or reviewer page to keep it here."
          action={
            <Link className="btn btn-primary" to="/agents/$slug" params={{ slug: ALL_NETWORKS }}>
              Browse agents
            </Link>
          }
        />
      ) : (
        GROUPS.map((group) => {
          const rows = starred.filter((star) => star.kind === group.kind);

          if (rows.length === 0) return null;

          return <StarredGroup key={group.kind} title={group.title} rows={rows} stats={stats} />;
        })
      )}
    </>
  );
}
