import { Link } from '@tanstack/react-router';
import type { ChainInfo, FeedbackEvent } from '../../../shared/lib/explorer';
import { formatScore, isNestedControl, shortAddress } from '../../../shared/lib/explorer';
import {
  AddressIdenticon,
  AgentCell,
  FeedbackFileCell,
  FeedbackNote,
  FeedbackTagsCell,
  FeedbackWhenCell,
  useFeedbackOpen,
} from '../../../shared/ui';

export function NetworkLatestRow({ row, chain }: { row: FeedbackEvent; chain: ChainInfo }) {
  const open = useFeedbackOpen(chain.slug);

  return (
    <tr
      className={`row-link${row.revoked ? ' revoked' : ''}`}
      role="link"
      tabIndex={0}
      aria-label={`Open ${row.agentName ?? `Agent #${row.tokenId}`}`}
      onClick={(event) => open(row, event)}
      onKeyDown={(event) => {
        if (isNestedControl(event.target)) return;

        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          open(row);
        }
      }}
    >
      <td>
        <AgentCell
          name={row.agentName}
          tokenId={row.tokenId}
          seed={`${row.chainId ?? chain.chainId}:${row.tokenId.toString()}`}
        />
      </td>
      <td>
        <Link
          to="/reviewers/$slug/$address"
          params={{ slug: chain.slug, address: row.client }}
          className="address-mark mono"
          onClick={(event) => event.stopPropagation()}
        >
          <AddressIdenticon address={row.client} />
          {shortAddress(row.client)}
        </Link>
      </td>
      <td className="num">
        <b>{formatScore(row.value)}</b>
      </td>
      <FeedbackTagsCell row={row} />
      <td className="text-cell">
        <FeedbackNote uri={row.feedbackURI} />
      </td>
      <FeedbackFileCell row={row} />
      <FeedbackWhenCell createdAt={row.createdAt} />
    </tr>
  );
}
