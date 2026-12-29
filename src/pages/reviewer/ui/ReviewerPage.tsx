import { useParams } from '@tanstack/react-router';
import { isAddress } from 'viem';
import { findChainBySlug } from '../../../shared/lib/explorer';
import { EmptyState, UnknownNetworkState } from '../../../shared/ui';
import { ReviewerContent } from './ReviewerContent';
import { ReviewerHead } from './ReviewerHead';
import { useReviewerData } from './useReviewerData';
import { useReviewerWallet } from './useReviewerWallet';

export function ReviewerPage() {
  const { slug, address: addressParam } = useParams({ from: '/reviewers/$slug/$address' });
  const chain = findChainBySlug(slug);
  const address = isAddress(addressParam, { strict: false }) ? addressParam : undefined;
  const reviewer = useReviewerData(chain, address);
  const wallet = useReviewerWallet(chain, address);

  if (!address) {
    return (
      <EmptyState
        titleLevel={1}
        title="Not an address"
        hint={`“${addressParam}” is not a 0x address.`}
      />
    );
  }

  if (!chain) return <UnknownNetworkState />;

  return (
    <>
      <ReviewerHead chain={chain} address={address} />
      <ReviewerContent
        chain={chain}
        address={address}
        profile={reviewer.profile}
        activity={reviewer.activity}
        feed={reviewer.feed}
        feedError={reviewer.feedError}
        loadingFeed={reviewer.loadingFeed}
        olderFailed={reviewer.olderFailed}
        wallet={wallet.data}
        walletLoading={wallet.loading}
        onRetry={reviewer.retry}
      />
    </>
  );
}
