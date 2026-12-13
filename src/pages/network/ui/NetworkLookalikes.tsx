import { ScanEye } from 'lucide-react';
import type { ChainInfo } from '../../../shared/lib/explorer';
import { useTablePage } from '../../../shared/lib/explorer';
import type { LookalikeGroup } from '../../../shared/lib/explorer';
import { EmptyState, PAGE_SIZE_OPTIONS, Pagination } from '../../../shared/ui';
import { LookalikeGroupCard } from './LookalikeGroupCard';

const PAGE_SIZE = 25;

export function NetworkLookalikes({
  groups,
  chain,
}: {
  groups: LookalikeGroup[];
  chain: ChainInfo;
}) {
  const paged = useTablePage(groups, PAGE_SIZE);

  return (
    <>
      <p className="muted note">
        Agents rated by nearly the same set of reviewers (overlap ≥ 80%, at least 2 shared). One
        crowd reviewing several agents together is how feedback rings and agent farms look — and
        also how a test suite looks.
      </p>
      {groups.length === 0 ? (
        <EmptyState
          icon={ScanEye}
          title="No lookalike groups"
          hint="No two agents on this chain share enough reviewers to form a cluster."
        />
      ) : null}
      <ul className="groups">
        {paged.rows.map((group) => (
          <LookalikeGroupCard
            key={group.agents.map((agent) => agent.tokenId.toString()).join('-')}
            group={group}
            chain={chain}
          />
        ))}
      </ul>
      <Pagination
        page={paged.page}
        pageSize={paged.pageSize}
        total={paged.total}
        hasMore={paged.hasMore}
        onPage={paged.goPage}
        pageSizeOptions={PAGE_SIZE_OPTIONS}
        onPageSize={paged.setPageSize}
      />
    </>
  );
}
