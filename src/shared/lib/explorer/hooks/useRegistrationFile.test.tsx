import { renderHook, waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { RegistrationFile } from '../data/types';
import { useRegistrationFile } from './useRegistrationFile';

/** A local `data:` URI keeps the hook test off the network. */
function dataUri(name: string): string {
  return `data:application/json,${encodeURIComponent(JSON.stringify({ name }))}`;
}

function known(name: string): RegistrationFile {
  return { name, services: [], supportedTrust: [], raw: { name } };
}

describe('useRegistrationFile', () => {
  it('resolves the file behind a URI', async () => {
    const { result } = renderHook(() => useRegistrationFile(dataUri('Atlas Broker')));

    expect(result.current).toBeUndefined();
    await waitFor(() => expect(result.current?.name).toBe('Atlas Broker'));
  });

  it('returns a file the source already resolved', () => {
    const file = known('Nova Scout');
    const { result } = renderHook(() =>
      useRegistrationFile('https://unused.example/agent.json', file)
    );

    expect(result.current).toBe(file);
  });

  it('settles on null without a URI', () => {
    const { result } = renderHook(() => useRegistrationFile(undefined));

    expect(result.current).toBeNull();
  });
});
