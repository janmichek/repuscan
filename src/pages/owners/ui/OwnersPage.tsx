import { useParams } from '@tanstack/react-router';
import { Wallet } from 'lucide-react';
import { PageHeader } from '../../../shared/ui';
import { NetworkPicker } from '../../../features/network-picker';
import { OwnersResults } from './OwnersResults';
import { useOwnersWindow } from './useOwnersWindow';

export function OwnersPage() {
  const { slug } = useParams({ from: '/owners/$slug' });
  const window = useOwnersWindow(slug);

  return (
    <>
      <PageHeader
        title="Owners"
        description="Every indexed agent, one row per owner address."
        icon={Wallet}
        facts={window.facts}
        note={window.note}
        loading={window.loading && !window.owners}
        actions={<NetworkPicker routeName="owners" slug={slug} />}
      />

      <OwnersResults
        owners={window.owners}
        loading={window.loading}
        error={window.error}
        headers={window.headers}
        slug={slug}
        showNetworks={window.scope.all}
        page={window.page}
        pageSize={window.pageSize}
        total={window.total}
        hasMore={window.hasMore}
        onRetry={() => {
          void window.load();
        }}
      />
    </>
  );
}
