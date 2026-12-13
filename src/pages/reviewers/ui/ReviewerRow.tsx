import {
  LABEL_DOCS,
  LABEL_INFO,
  chainById,
  formatNumber,
  networkNames,
  shortAddress,
  type ReviewerSummary,
} from '../../../shared/lib/explorer';
import { AddressIdenticon, ChainName, Hint, ReviewerChip } from '../../../shared/ui';

type Props = {
  reviewer: ReviewerSummary;
  all: boolean;
  onOpen: (reviewer: ReviewerSummary, event?: { target: EventTarget | null }) => void;
};

export function ReviewerRow({ reviewer, all, onOpen }: Props) {
  return (
    <tr
      className="row-link"
      role="link"
      tabIndex={0}
      aria-label={`Open reviewer ${shortAddress(reviewer.address)}`}
      onClick={(event) => onOpen(reviewer, event)}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          onOpen(reviewer);
        }
      }}
    >
      <td>
        <Hint text={reviewer.address} plain>
          <span className="address-mark mono">
            <AddressIdenticon address={reviewer.address} />
            {shortAddress(reviewer.address)}
          </span>
        </Hint>
      </td>
      <td className="num">{reviewer.rows}</td>
      <td className="num">{reviewer.agents}</td>
      {all ? (
        <td>
          <Hint text={networkNames(reviewer.chainIds)} plain>
            <span className="chain-list">
              {reviewer.chainIds.map((chainId) => (
                <ChainName
                  key={chainId}
                  chainId={chainId}
                  name={chainById(chainId)?.shortName ?? String(chainId)}
                  size={14}
                />
              ))}
            </span>
          </Hint>
        </td>
      ) : null}
      <td className="num">
        {reviewer.ratingAverage === null ? '—' : formatNumber(reviewer.ratingAverage)}
      </td>
      <td>
        {reviewer.labels.map((label) => (
          <Hint key={label} text={LABEL_INFO[label].rule} docs={LABEL_DOCS[label]}>
            <ReviewerChip label={label} />
          </Hint>
        ))}
        {reviewer.labels.length === 0 ? <span className="muted">—</span> : null}
      </td>
    </tr>
  );
}
