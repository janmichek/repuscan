import { renderHook } from '@testing-library/react';
import { expect, test } from 'vitest';
import { useDocumentTitle } from './useDocumentTitle';

test('sets the page title with the app suffix and restores it on unmount', () => {
  document.title = 'original title';

  const { rerender, unmount } = renderHook(({ title }) => useDocumentTitle(title), {
    initialProps: { title: 'Owner 0x1234…5678 · Base' },
  });

  expect(document.title).toBe('Owner 0x1234…5678 · Base · repuscan');

  rerender({ title: 'Reviewer 0x1234…5678 · Base' });
  expect(document.title).toBe('Reviewer 0x1234…5678 · Base · repuscan');

  unmount();
  expect(document.title).toBe('original title');
});
