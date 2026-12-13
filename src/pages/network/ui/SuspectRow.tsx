import { Link } from '@tanstack/react-router';
import type { ChainInfo } from '../../../shared/lib/explorer';
import { formatNumber, shortAddress } from '../../../shared/lib/explorer';
import type { SuspectReviewer } from '../../../shared/lib/explorer';
import { LABEL_DOCS, LABEL_INFO } from '../../../shared/lib/explorer';
import { AddressIdenticon, Hint, ReviewerChip } from '../../../shared/ui';

export function SuspectRow({ row, chain }: { row: SuspectReviewer; chain: ChainInfo }) {
  return (
    <tr className="row-link" role="link" tabIndex={0}>
      <td>
        <Hint text={row.client} plain>
          <Link
            to="/reviewers/$slug/$address"
            params={{ slug: chain.slug, address: row.client }}
            className="address-mark mono"
          >
            <AddressIdenticon address={row.client} />
            {shortAddress(row.client)}
          </Link>
        </Hint>
      </td>
      <td className="num">{row.rows}</td>
      <td className="num">{row.agents}</td>
      <td className="num">{formatNumber(row.average)}</td>
      <td>
        {row.labels.map((label) => (
          <Hint key={label} text={LABEL_INFO[label].rule} docs={LABEL_DOCS[label]}>
            <ReviewerChip label={label} />
          </Hint>
        ))}
      </td>
    </tr>
  );
}
