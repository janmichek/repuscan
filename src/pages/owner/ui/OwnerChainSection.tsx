import { ChainName } from '../../../shared/ui';
import { OwnerAgentsTable } from './OwnerAgentsTable';
import type { OwnerOrder, OwnerSort } from './ownerSearch';
import type { OwnerChainGroup } from './useOwnerAllChains';

type Props = {
  group: OwnerChainGroup;
  sort: OwnerSort | null;
  order: OwnerOrder;
  onSort: (next: OwnerSort) => void;
};

export function OwnerChainSection({ group, sort, order, onSort }: Props) {
  return (
    <section className="panel">
      <h3>
        <ChainName chainId={group.chain.chainId} name={group.chain.name} />
        <small>{group.items.length} agents</small>
      </h3>
      <OwnerAgentsTable
        items={group.items}
        chain={group.chain}
        scores={group.scores}
        sort={sort}
        order={order}
        canSortCreated
        createdSort={sort === 'created' ? order : null}
        onSort={onSort}
      />
    </section>
  );
}
