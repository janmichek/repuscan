import { act, cleanup, render } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { BrandMark } from './BrandMark';

const STAR_CUT =
  'M11.1 4.7 L12.13 7.38 L15 7.53 L12.76 9.34 L13.51 12.12 L11.1 10.55 L8.69 12.12 L9.44 9.34 L7.2 7.53 L10.07 7.38 Z';

let frames: Array<{ id: number; cb: FrameRequestCallback }> = [];
let nextFrameId = 1;
let mediaMatches = false;
let mediaListeners: Array<() => void> = [];

function installAnimation(): void {
  frames = [];
  nextFrameId = 1;
  vi.stubGlobal('requestAnimationFrame', (cb: FrameRequestCallback) => {
    const id = nextFrameId++;

    frames.push({ id, cb });

    return id;
  });
  vi.stubGlobal('cancelAnimationFrame', (id: number) => {
    frames = frames.filter((frame) => frame.id !== id);
  });
  vi.spyOn(performance, 'now').mockReturnValue(0);
}

function installMedia(matches: boolean): void {
  mediaMatches = matches;
  mediaListeners = [];
  vi.stubGlobal('matchMedia', (query: string) => ({
    get matches() {
      return mediaMatches;
    },
    media: query,
    onchange: null,
    addEventListener: (_event: string, listener: () => void) => {
      mediaListeners.push(listener);
    },
    removeEventListener: (_event: string, listener: () => void) => {
      mediaListeners = mediaListeners.filter((entry) => entry !== listener);
    },
    dispatchEvent: () => true,
  }));
}

function stepFrames(now: number): void {
  const due = frames;

  frames = [];

  for (const frame of due) {
    frame.cb(now);
  }
}

function setReducedMotion(matches: boolean): void {
  mediaMatches = matches;

  for (const listener of mediaListeners) {
    listener();
  }
}

beforeEach(() => {
  installAnimation();
  installMedia(false);
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe('BrandMark', () => {
  it('cuts the star out of the R with a mask', () => {
    const { container } = render(<BrandMark />);
    const mask = container.querySelector('mask');

    expect(mask).toBeTruthy();
    expect(mask?.querySelector('path')?.getAttribute('d')).toBe(STAR_CUT);
    expect(container.querySelector('path[mask]')?.getAttribute('mask')).toContain(mask?.id);
  });

  it('does not schedule animation for a static mark', () => {
    render(<BrandMark />);

    expect(frames).toHaveLength(0);
  });

  it('spins the star inside the R while animated', () => {
    const { container } = render(<BrandMark animated />);
    const star = container.querySelector('mask path');

    expect(star?.getAttribute('d')).toBe(STAR_CUT);
    expect(frames).toHaveLength(1);

    act(() => stepFrames(2000));

    expect(star?.getAttribute('d')).not.toBe(STAR_CUT);
    expect(frames).toHaveLength(1);
  });

  it('stays still when reduced motion is preferred and reacts to changes', () => {
    installMedia(true);

    const { container } = render(<BrandMark animated />);
    const star = container.querySelector('mask path');

    expect(frames).toHaveLength(0);
    expect(star?.getAttribute('d')).toBe(STAR_CUT);

    act(() => setReducedMotion(false));

    expect(frames).toHaveLength(1);

    act(() => stepFrames(2000));

    expect(star?.getAttribute('d')).not.toBe(STAR_CUT);

    act(() => setReducedMotion(true));

    expect(frames).toHaveLength(0);
    expect(star?.getAttribute('d')).toBe(STAR_CUT);
  });

  it('stops the loop and restores the star on unmount', () => {
    const { container, unmount } = render(<BrandMark animated />);
    const star = container.querySelector('mask path');

    act(() => stepFrames(2000));

    expect(star?.getAttribute('d')).not.toBe(STAR_CUT);

    unmount();

    expect(frames).toHaveLength(0);
    expect(star?.getAttribute('d')).toBe(STAR_CUT);
  });
});
