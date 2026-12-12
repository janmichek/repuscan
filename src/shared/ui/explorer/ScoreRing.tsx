type Props = {
  /** 0–100 filtered score. The ring is decorative; the tile value carries the text. */
  value: number;
};

const RADIUS = 23;

/** 270° of the ring is the scale, starting at 7 o'clock. */
const SCALE = 75;
const START = -90;

function clamp(n: number): number {
  return Math.max(0, Math.min(100, n));
}

export function ScoreRing({ value }: Props) {
  const filled = (clamp(value) / 100) * SCALE;

  return (
    <svg className="score-ring" viewBox="0 0 56 56" aria-hidden="true">
      <circle
        className="score-ring-track"
        cx="28"
        cy="28"
        r={RADIUS}
        transform={`rotate(${START} 28 28)`}
      />
      <circle
        className="score-ring-fill"
        cx="28"
        cy="28"
        r={RADIUS}
        pathLength={100}
        strokeDasharray={`${filled} 100`}
        transform={`rotate(${START} 28 28)`}
      />
    </svg>
  );
}
