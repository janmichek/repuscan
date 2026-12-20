import { useParams } from '@tanstack/react-router';
import { isAddress } from 'viem';
import type { ReactNode } from 'react';
import { EmptyState, TableSkeleton } from '../../../shared/ui';
import { OwnerChainSection } from './OwnerChainSection';
import { OwnerHead } from './OwnerHead';
import { useOwnerAllChains } from './useOwnerAllChains';
import { useOwnerSearch } from './useOwnerSearch';

const HEADERS = ['Agent', 'ID', 'Services', 'Feedback', 'Created'];

export function OwnerAllPage() {
  const { address: rawAddress } = useParams({ from: '/owners/$slug/$address' });
  const address = isAddress(rawAddress, { strict: false }) ? rawAddress : undefined;
  const { sort, order, toggleSort } = useOwnerSearch();
  const owned = useOwnerAllChains({ address, sort, order });

  if (!address) {
    return (
      <EmptyState
        titleLevel={1}
        title="Not an address"
        hint={`“${rawAddress}” is not a 0x address.`}
      />
    );
  }

  if (owned.error) {
    return (
      <>
        <OwnerHead address={address} />
        <section className="state">
          <p>Could not load agents: {owned.error}</p>
          <button type="button" onClick={owned.reload}>
            Retry
          </button>
        </section>
      </>
    );
  }

  let content: ReactNode;

  if (owned.loading || !owned.data) {
    content = (
      <TableSkeleton
        label="Loading agents"
        headers={HEADERS}
        numeric={['ID', 'Feedback', 'Created']}
      />
    );
  } else if (owned.data.length === 0) {
    content = (
      <EmptyState
        title="No agents on any chain"
        hint="This address owns no indexed agents on the supported networks."
      />
    );
  } else {
    content = owned.data.map((group) => (
      <OwnerChainSection
        key={group.chain.chainId}
        group={group}
        sort={sort}
        order={order}
        onSort={toggleSort}
      />
    ));
  }

  return (
    <>
      <OwnerHead address={address} />
      {content}
    </>
  );
}
