import { formatNumber, formatScore, type IndexedAgent } from '../../../../shared/lib/explorer';
import { Hint } from '../../../../shared/ui';

type Props = { agent: IndexedAgent; live?: boolean | undefined };

function intervalTitle(agent: IndexedAgent): string {
  const wallets = `${agent.uniqueWallets} wallet${agent.uniqueWallets === 1 ? '' : 's'}`;

  if (agent.ciLow === null || agent.ciHigh === null) {
    return `rep-1.0 ${agent.confidence} confidence · ${wallets} · too few units for an interval`;
  }

  return `rep-1.0 ${agent.confidence} confidence · 80% interval ${formatNumber(agent.ciLow)}–${formatNumber(agent.ciHigh)} · ${wallets}`;
}

export function AgentScoreCell({ agent, live }: Props) {
  if (agent.unrated || agent.score === null) {
    if (live) {
      return (
        <td className="score-cell">
          <Hint
            text="rep-1.0 is computed by the index; this chain is read live until its backlog catches up."
            plain
          >
            <span className="score-cell-inner">
              <span className="score-unrated">—</span>
              <span className="score-note">score pending</span>
            </span>
          </Hint>
        </td>
      );
    }

    return (
      <td className="score-cell">
        <span className="score-cell-inner">
          <span className="score-unrated">Unrated</span>
          <span className="score-note">no ratings</span>
        </span>
      </td>
    );
  }

  const score = Math.max(0, Math.min(100, agent.score));

  return (
    <td className="score-cell">
      <Hint text={intervalTitle(agent)} plain>
        <span className="score-cell-inner">
          <span className="score-main">
            <span className="score-label">{formatScore(Math.round(score * 10) / 10)}</span>
            <span className={`chip score-confidence confidence-${agent.confidence}`}>
              {agent.confidence}
            </span>
          </span>
          <span className="score-track" aria-hidden="true">
            <span className="score-fill" style={{ width: `${score}%` }} />
          </span>
        </span>
      </Hint>
    </td>
  );
}
