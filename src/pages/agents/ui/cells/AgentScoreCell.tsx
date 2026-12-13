import { useRef } from 'react';
import type { MouseEvent, PointerEvent } from 'react';
import { formatNumber, type IndexedAgent } from '../../../../shared/lib/explorer';
import { Hint } from '../../../../shared/ui';

type Props = { agent: IndexedAgent; live?: boolean | undefined };

function intervalTitle(agent: IndexedAgent): string {
  const wallets = `${agent.uniqueWallets} wallet${agent.uniqueWallets === 1 ? '' : 's'}`;

  if (agent.ciLow === null || agent.ciHigh === null) {
    return `rep-1.0 ${agent.confidence} confidence · ${wallets} · too few units for an interval`;
  }

  return `rep-1.0 ${agent.confidence} confidence · 80% interval ${formatNumber(agent.ciLow)}–${formatNumber(agent.ciHigh)} · ${wallets}`;
}

function useScoreTap() {
  const wasFocused = useRef(false);

  return {
    onPointerDown: (event: PointerEvent<HTMLButtonElement>) => {
      wasFocused.current = document.activeElement === event.currentTarget;
    },
    onClick: (event: MouseEvent<HTMLButtonElement>) => {
      event.stopPropagation();

      if (!wasFocused.current) return;

      wasFocused.current = false;
      event.currentTarget.blur();
    },
  };
}

export function AgentScoreCell({ agent, live }: Props) {
  const tap = useScoreTap();

  if (agent.unrated || agent.score === null) {
    if (live) {
      return (
        <td className="score-cell">
          <Hint
            text="rep-1.0 is computed by the index; this chain is read live until its backlog catches up. Score pending."
            plain
          >
            <button
              type="button"
              className="score-cell-inner score-trigger"
              aria-label="Score pending"
              onClick={(event) => event.stopPropagation()}
            >
              <span className="score-unrated">—</span>
            </button>
          </Hint>
        </td>
      );
    }

    return (
      <td className="score-cell">
        <Hint
          text="No ratings yet: rep-1.0 needs at least one rating row. Telemetry, outcomes and quantities are listed but never scored."
          plain
        >
          <button
            type="button"
            className="score-cell-inner score-trigger"
            aria-label="Unrated — no ratings yet"
            {...tap}
          >
            <span className="score-unrated">Unrated</span>
          </button>
        </Hint>
      </td>
    );
  }

  const score = Math.max(0, Math.min(100, agent.score));

  return (
    <td className="score-cell">
      <Hint text={intervalTitle(agent)} plain>
        <button
          type="button"
          className="score-cell-inner score-trigger"
          aria-label={intervalTitle(agent)}
          {...tap}
        >
          <span className="score-main">
            <span className="score-label">{score.toFixed(1)}</span>
            <span
              className={`score-confidence-dot confidence-${agent.confidence}`}
              aria-hidden="true"
            />
          </span>
          <span className="score-track" aria-hidden="true">
            <span className="score-fill" style={{ width: `${score}%` }} />
          </span>
        </button>
      </Hint>
    </td>
  );
}
