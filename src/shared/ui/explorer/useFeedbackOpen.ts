import { useNavigate } from '@tanstack/react-router';
import { chainById, isNestedControl } from '../../lib/explorer';
import type { FeedbackEvent } from '../../lib/explorer';

export function useFeedbackOpen(slug: string) {
  const navigate = useNavigate();

  return (row: FeedbackEvent, event?: { target: EventTarget | null }) => {
    if (event && isNestedControl(event.target)) return;
    const chain = chainById(row.chainId ?? 0);
    const chainSlug = chain?.slug ?? slug;

    if (row.index === undefined) {
      void navigate({
        to: '/agents/$slug/$id',
        params: { slug: chainSlug, id: row.tokenId.toString() },
      });

      return;
    }

    void navigate({
      to: '/agents/$slug/$id/feedback/$index',
      params: { slug: chainSlug, id: row.tokenId.toString(), index: String(row.index) },
      search: { client: row.client },
    });
  };
}
