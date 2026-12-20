import { useParams } from '@tanstack/react-router';
import { ALL_NETWORKS } from '../../../shared/lib/explorer';
import { OwnerAllPage } from './OwnerAllPage';
import { OwnerChainPage } from './OwnerChainPage';

export function OwnerPage() {
  const { slug } = useParams({ from: '/owners/$slug/$address' });

  return slug === ALL_NETWORKS ? <OwnerAllPage /> : <OwnerChainPage />;
}
