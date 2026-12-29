import { useParams } from '@tanstack/react-router';
import { isAddress } from 'viem';
import { findChainBySlug } from '../../../shared/lib/explorer';
import { useOwnerList } from './useOwnerList';
import { useOwnerScores } from './useOwnerScores';
import { useOwnerSearch } from './useOwnerSearch';

export function useOwnerAgents() {
  const { slug, address: rawAddress } = useParams({ from: '/owners/$slug/$address' });
  const chain = findChainBySlug(slug);
  const address = isAddress(rawAddress, { strict: false }) ? rawAddress : undefined;
  const { page, pageSize, sort, order, toggleSort } = useOwnerSearch();

  const { data, error, loading, reload } = useOwnerList({
    chain,
    address,
    page,
    pageSize,
    sort,
    order,
  });

  const chainScores = useOwnerScores(chain, data?.scores ? undefined : data?.items);
  const scores = data?.scores ?? chainScores;
  const canSortCreated = data?.sourceKind !== 'rpc';
  const createdSort = canSortCreated && sort === 'created' ? order : null;

  return {
    slug,
    address,
    rawAddress,
    chain,
    page,
    pageSize,
    sort,
    order,
    data,
    error,
    loading,
    reload,
    scores,
    canSortCreated,
    createdSort,
    toggleSort,
  };
}

export type OwnerAgentState = ReturnType<typeof useOwnerAgents>;
