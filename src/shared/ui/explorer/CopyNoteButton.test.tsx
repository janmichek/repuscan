import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { CopyNoteButton } from './CopyNoteButton';

const writeText = vi.hoisted(() => vi.fn());

beforeEach(() => {
  writeText.mockReset();
  Object.defineProperty(navigator, 'clipboard', {
    configurable: true,
    value: { writeText },
  });
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe('CopyNoteButton', () => {
  test('copies the full text and confirms for a moment', async () => {
    writeText.mockResolvedValue(undefined);
    const note = 'Polygon vs Base x402 comparison notes';
    render(<CopyNoteButton text={note} />);
    vi.useFakeTimers();

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Copy feedback text' }));
      await Promise.resolve();
    });

    expect(writeText).toHaveBeenCalledWith(note);
    expect(screen.getByRole('button', { name: 'Copied feedback text' })).toBeTruthy();

    act(() => {
      vi.advanceTimersByTime(1600);
    });

    expect(screen.getByRole('button', { name: 'Copy feedback text' })).toBeTruthy();
  });

  test('keeps the copy label when the clipboard is unavailable', async () => {
    writeText.mockRejectedValue(new Error('blocked'));
    render(<CopyNoteButton text="short note" />);

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Copy feedback text' }));
      await Promise.resolve();
    });

    expect(screen.getByRole('button', { name: 'Copy feedback text' })).toBeTruthy();
  });
});
