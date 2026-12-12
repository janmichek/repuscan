import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { Hint } from './Hint';

function tip() {
  return screen.queryByRole('tooltip');
}

function advance(ms: number) {
  act(() => {
    vi.advanceTimersByTime(ms);
  });
}

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe('Hint', () => {
  test('shows after the delay and hides after leaving', () => {
    render(
      <Hint text="first" plain>
        <button type="button">Trigger</button>
      </Hint>
    );

    fireEvent.mouseEnter(screen.getByRole('button'));
    expect(tip()).toBeNull();

    advance(220);
    expect(tip()?.textContent).toContain('first');

    fireEvent.mouseLeave(screen.getByRole('button'));
    expect(tip()).not.toBeNull();

    advance(300);
    expect(tip()).toBeNull();
  });

  test('cancels a pending show when the pointer leaves early', () => {
    render(
      <Hint text="first" plain>
        <button type="button">Trigger</button>
      </Hint>
    );

    const trigger = screen.getByRole('button');
    fireEvent.mouseEnter(trigger);
    fireEvent.mouseLeave(trigger);

    advance(1000);
    expect(tip()).toBeNull();
  });

  test('keeps the hint open while the pointer is on the bubble', () => {
    render(
      <Hint text="first" plain>
        <button type="button">Trigger</button>
      </Hint>
    );

    const trigger = screen.getByRole('button');
    fireEvent.mouseEnter(trigger);
    advance(220);

    const bubble = screen.getByRole('tooltip');
    fireEvent.mouseLeave(trigger);
    fireEvent.mouseEnter(bubble);

    advance(300);
    expect(tip()).not.toBeNull();

    fireEvent.mouseLeave(bubble);
    advance(300);
    expect(tip()).toBeNull();
  });

  test('replaces an open hint instead of leaving it stuck', () => {
    render(
      <>
        <Hint text="first" plain>
          <button type="button">First</button>
        </Hint>
        <Hint text="second" plain>
          <button type="button">Second</button>
        </Hint>
      </>
    );

    const first = screen.getByRole('button', { name: 'First' });
    const second = screen.getByRole('button', { name: 'Second' });

    fireEvent.mouseEnter(first);
    advance(220);
    expect(tip()?.textContent).toContain('first');

    // Leaving the first and entering the second used to cancel the first
    // hint's hide timer, so its bubble stayed open forever.
    fireEvent.mouseLeave(first);
    fireEvent.mouseEnter(second);
    advance(1000);

    expect(tip()?.textContent).toContain('second');
    expect(screen.queryByText('first')).toBeNull();
  });
});
