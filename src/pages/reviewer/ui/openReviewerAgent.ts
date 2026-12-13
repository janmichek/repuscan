import type { useNavigate } from '@tanstack/react-router';
import { isNestedControl } from '../../../shared/lib/explorer';

/** Row activation for a reviewer's agent tables. */
export function openReviewerAgent(
  navigate: ReturnType<typeof useNavigate>,
  slug: string
): (tokenId: bigint, event?: { target: EventTarget | null }) => void {
  return (tokenId, event) => {
    if (event && isNestedControl(event.target)) return;

    void navigate({
      to: '/agents/$slug/$id',
      params: { slug, id: tokenId.toString() },
    });
  };
}
