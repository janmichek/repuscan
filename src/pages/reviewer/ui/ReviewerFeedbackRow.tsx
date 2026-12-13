import { formatScore, type ChainInfo, type FeedbackEvent } from '../../../shared/lib/explorer';
import {
  AgentAvatar,
  FeedbackFileCell,
  FeedbackNote,
  FeedbackTagsCell,
  FeedbackWhenCell,
} from '../../../shared/ui';

type Props = {
  row: FeedbackEvent;
  chain: ChainInfo;
  onOpen: (tokenId: bigint, event?: { target: EventTarget | null }) => void;
};

export function ReviewerFeedbackRow({ row, chain, onOpen }: Props) {
  const fallback = `Agent #${row.tokenId.toString()}`;
  const name = row.agentName ?? fallback;

  return (
    <tr
      className={`row-link${row.revoked ? ' revoked' : ''}`}
      role="link"
      tabIndex={0}
      aria-label={`Open ${row.agentName ?? `Agent #${row.tokenId}`}`}
      onClick={(event) => onOpen(row.tokenId, event)}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          onOpen(row.tokenId);
        }
      }}
    >
      <td>
        <div className="agent-cell">
          <AgentAvatar
            label={name}
            seed={`${row.chainId ?? chain.chainId}:${row.tokenId.toString()}`}
          />
          <div className="agent-name">
            <span className="agent-title">{name}</span>
            {name === fallback ? null : <small className="muted">#{row.tokenId.toString()}</small>}
          </div>
        </div>
      </td>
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
