import { Link } from '@tanstack/react-router';
import { shortAddress } from '../../../shared/lib/explorer';
import type { LookalikeGroup } from '../../../shared/lib/explorer';
import { AddressIdenticon } from '../../../shared/ui';

type Props = {
  reviewers: LookalikeGroup['reviewers'];
  slug: string;
  hidden: number;
  onMore: () => void;
};

export function LookalikeReviewerLinks({ reviewers, slug, hidden, onMore }: Props) {
  return (
    <div className="lookalike-reviewers">
      {reviewers.map((reviewer) => (
        <Link
          key={reviewer}
          to="/reviewers/$slug/$address"
          params={{ slug, address: reviewer }}
          className="lookalike-reviewer address-mark mono"
        >
          <AddressIdenticon address={reviewer} />
          {shortAddress(reviewer)}
        </Link>
      ))}
      {hidden > 0 ? (
        <button
          type="button"
          className="lookalike-more-reviewers"
          aria-label={`Show the remaining ${hidden} reviewers`}
          onClick={onMore}
        >
          +{hidden} more
        </button>
      ) : null}
    </div>
  );
}
