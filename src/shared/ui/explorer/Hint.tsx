import {
  cloneElement,
  useEffect,
  useId,
  useRef,
  useState,
  type FocusEvent,
  type MouseEvent,
  type ReactElement,
} from 'react';
import { createPortal } from 'react-dom';
import { Link } from '@tanstack/react-router';
import type { DocsAnchor } from '../../lib/explorer/data/docsAnchors';

type HintChild = ReactElement<{
  onMouseEnter?: (event: MouseEvent<HTMLElement>) => void;
  onMouseLeave?: () => void;
  onFocus?: (event: FocusEvent<HTMLElement>) => void;
  onBlur?: () => void;
}>;

type BaseProps = {
  text?: string | undefined;
  children: HintChild;
};

type Props = BaseProps &
  (
    | {
        /** Docs page section id to land on. Required whenever the hint shows “More”. */
        plain?: false | undefined;
        docs: DocsAnchor;
      }
    | {
        /** Truncated values / labels: app popup only, no Docs “More” link. */
        plain: true;
        docs?: never;
      }
  );

type Spot = { x: number; y: number; below: boolean };

const SHOW_DELAY_MS = 220;
const HIDE_DELAY_MS = 300;
const HINT_MAX_WIDTH = 280;
const HINT_EDGE = 12;
const HINT_GAP = 8;

/**
 * The hint currently on screen, if any. Each hint owns its own timers, and
 * opening one closes the previous one so two bubbles can never stack.
 */
let active: { id: string; close: () => void } | null = null;

/**
 * Reka-style tooltip on an arbitrary child. The child keeps its own box, so a
 * tile stays a tile and a table button stays a button; the bubble is portalled
 * and placed from the child's rect.
 *
 * Each hint owns its timers, so leaving one hint and entering another cannot
 * cancel the first one's hide and leave it stuck on screen. Timers are read
 * through refs: the pointer can leave the trigger and enter the bubble before
 * React re-renders, and cancelling the actual timer synchronously is what keeps
 * the hint open on that crossing.
 */
function useHint() {
  const [spot, setSpot] = useState<Spot | null>(null);
  const id = useId();
  const showTimer = useRef<number | undefined>(undefined);
  const hideTimer = useRef<number | undefined>(undefined);

  useEffect(
    () => () => {
      window.clearTimeout(showTimer.current);
      window.clearTimeout(hideTimer.current);

      if (active?.id === id) active = null;
    },
    [id]
  );

  function cancelHide() {
    window.clearTimeout(hideTimer.current);
    hideTimer.current = undefined;
  }

  function hide() {
    setSpot(null);

    if (active?.id === id) active = null;
  }

  function show(node: HTMLElement) {
    window.clearTimeout(showTimer.current);
    cancelHide();
    showTimer.current = window.setTimeout(() => {
      if (active && active.id !== id) active.close();

      active = { id, close: hide };

      const rect = node.getBoundingClientRect();
      const half = HINT_MAX_WIDTH / 2;
      const min = half + HINT_EDGE;
      const max = window.innerWidth - half - HINT_EDGE;
      const x = Math.min(Math.max(rect.left + rect.width / 2, min), max);
      const below = rect.top < 120;
      const y = below ? rect.bottom + HINT_GAP : rect.top - HINT_GAP;

      setSpot({ x, y, below });
    }, SHOW_DELAY_MS);
  }

  function scheduleHide() {
    window.clearTimeout(showTimer.current);
    cancelHide();
    hideTimer.current = window.setTimeout(hide, HIDE_DELAY_MS);
  }

  return { spot, show, scheduleHide, cancelHide };
}

export function Hint({ text, docs, plain, children }: Props) {
  const { spot, show, scheduleHide, cancelHide } = useHint();

  if (!text) return children;

  const child = cloneElement(children, {
    onMouseEnter: (event) => show(event.currentTarget),
    onMouseLeave: scheduleHide,
    onFocus: (event) => show(event.currentTarget),
    onBlur: scheduleHide,
  });

  return (
    <>
      {child}
      {spot
        ? createPortal(
            <span
              className={`hint${spot.below ? ' hint-below' : ''}`}
              role="tooltip"
              style={{
                position: 'fixed',
                left: spot.x,
                top: spot.y,
                zIndex: 60,
                transform: spot.below ? 'translate(-50%, 0)' : 'translate(-50%, -100%)',
              }}
              onMouseEnter={cancelHide}
              onMouseLeave={scheduleHide}
            >
              <span className="hint-text">{text}</span>
              {plain ? null : (
                <Link className="hint-more" to="/docs" hash={docs}>
                  More
                </Link>
              )}
            </span>,
            document.body
          )
        : null}
    </>
  );
}
