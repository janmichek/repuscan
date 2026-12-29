import { formatScore, type ChainInfo, type FeedbackEvent } from '../../../shared/lib/explorer';
import {
  FeedbackAgentCell,
  FeedbackFileCell,
  FeedbackNote,
  FeedbackTagsCell,
  FeedbackWhenCell,
} from '../../../shared/ui';

type Props = {
  row: FeedbackEvent;
  chain: ChainInfo;
  onOpen: (row: FeedbackEvent, event?: { target: EventTarget | null }) => void;
};

export function ReviewerFeedbackRow({ row, chain, onOpen }: Props) {
  return (
    <tr
      className={`row-link${row.revoked ? ' revoked' : ''}`}
      role="link"
      tabIndex={0}
      aria-label={`Open feedback for ${row.agentName ?? `Agent #${row.tokenId}`}`}
      onClick={(event) => onOpen(row, event)}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          onOpen(row);
        }
      }}
    >
      <FeedbackAgentCell row={row} chain={chain} />
      <td className="num">
        <b>{formatScore(row.value)}</b>
        {row.revoked ? (
          <>
            {' '}
            <span className="chip">revoked</span>
          </>
        ) : null}
      </td>
      <FeedbackTagsCell row={row} />
      <td className="text-cell">
        <FeedbackNote uri={row.feedbackURI} />
      </td>
      <FeedbackFileCell row={row} />
      <FeedbackWhenCell createdAt={row.createdAt} chain={chain} txHash={row.txHash} />
    </tr>
  );
}
