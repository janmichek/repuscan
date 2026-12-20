import { agentScanUrl, formatNumber, type ChainInfo } from '../../../lib/explorer';
import type { ScanScore } from '../../../lib/explorer/data/scan';
import type { Feedback } from '../../../lib/explorer/data/types';
import { notesFor } from './compareNotes';

type Props = {
  chain: ChainInfo;
  tokenId: bigint;
  feedback: Feedback[];
  raw: number | null;
  scan: ScanScore;
};

export function CompareDetails({ chain, tokenId, feedback, raw, scan }: Props) {
  const notes = notesFor(scan, raw, feedback);

  return (
    <>
      <section className="panel tab-panel compare-dimensions">
        <h3>
          Its dimensions <small className="muted">score · weight in the total</small>
        </h3>
        <ul className="methods-funnel">
          {scan.dimensions.map((dimension) => (
            <li key={dimension.id}>
              <span className="bar-label">
                {dimension.label}
                <small className="bar-hint muted">
                  {Math.round(dimension.weight * 100)}% weight
                </small>
              </span>
              <span className="bar-track" aria-hidden="true">
                <span style={{ width: `${Math.min(100, dimension.score)}%` }} />
              </span>
              <span className="bar-value">{formatNumber(dimension.score)}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="panel tab-panel compare-notes">
        <h3>Why the numbers differ</h3>
        <ol className="compare-notes-list">
          {notes.map((note, index) => (
            <li key={note}>
              <span className="compare-note-num">{String(index + 1).padStart(2, '0')}</span>
              <span>{note}</span>
            </li>
          ))}
        </ol>
      </section>

      <section className="panel tab-panel methods-download compare-footer">
        <div className="methods-download-copy">
          <h3>8004scan scoring</h3>
          <p className="muted note">
            {scan.algorithm ?? 'Scoring'}
            {scan.scoredAt ? `, scored ${scan.scoredAt.slice(0, 10)}` : ''}.
          </p>
        </div>
        <a
          className="btn"
          href={agentScanUrl(chain, tokenId)}
          target="_blank"
          rel="noopener noreferrer"
        >
          Open on 8004scan ↗
        </a>
      </section>
    </>
  );
}
