import { useQuery } from '@tanstack/react-query';
import { useSearch } from '@tanstack/react-router';
import { fetchOwnerDirectory, type OwnerDirectoryListQuery } from '../../../shared/api';
import { errorMessage, useScope } from '../../../shared/lib/explorer';
import type { PageFact } from '../../../shared/ui';
import { ownersPage, ownersPageSize } from './ownersSearch';

export function useOwnersWindow(slug: string) {
  const search = useSearch({ from: '/owners/$slug' });
  const page = ownersPage(search.page);
  const pageSize = ownersPageSize(search.pageSize);
  const scope = useScope(slug);
  const directory = useOwnerDirectory(scope, page, pageSize);
  const indexedPage = directory.data ?? undefined;

  const view = ownerView({
    count: indexedPage?.total,
    scanned: indexedPage?.scanned ?? 0,
    all: scope.all,
    chainCount: scope.chains.length,
    loaded: indexedPage !== undefined,
  });

  return {
    scope,
    owners: indexedPage?.items,
    facts: view.facts,
    note: view.note,
    headers: ownerHeaders(scope.all),
    error: directory.error ? errorMessage(directory.error) : undefined,
    loading: directory.isFetching,
    load: () => directory.refetch(),
    page,
    pageSize,
    total: indexedPage?.total,
    hasMore: indexedPage?.hasMore ?? false,
  };
}

function useOwnerDirectory(scope: ReturnType<typeof useScope>, page: number, pageSize: number) {
  return useQuery({
    queryKey: ['owners', 'directory', scope.key, page, pageSize],
    queryFn: () =>
      fetchOwnerDirectory(ownerDirectoryQuery(scope.chains, scope.all, page, pageSize)),
    retry: false,
  });
}

function ownerDirectoryQuery(
  chains: { chainId: number; testnet: boolean }[],
  all: boolean,
  page: number,
  pageSize: number
): OwnerDirectoryListQuery {
  const params: OwnerDirectoryListQuery = { page, pageSize };
  const first = chains[0];

  if (first) params.env = first.testnet ? 'testnet' : 'mainnet';

  if (!all && first) params.chain = first.chainId;

  return params;
}

function ownerView(input: {
  count: number | undefined;
  scanned: number;
  all: boolean;
  chainCount: number;
  loaded: boolean;
}) {
  const { count, scanned, all, chainCount, loaded } = input;

  if (!loaded || count === undefined) {
    const facts: PageFact[] = [];

    return { facts, note: undefined };
  }

  const facts: PageFact[] = [
    { value: count.toLocaleString(), label: 'owners' },
    { value: scanned.toLocaleString(), label: 'agents indexed' },
  ];

  if (all) facts.push({ value: String(chainCount), label: 'networks' });

  const where = all ? 'across these networks' : 'on this network';

  return { facts, note: `Built from every indexed agent ${where}, one row per owner address.` };
}

function ownerHeaders(all: boolean): string[] {
  if (all) return ['Owner', 'Agents', 'Scale', 'Networks', 'Newest agent'];

  return ['Owner', 'Agents', 'Scale', 'Newest agent'];
}
