import { useEffect, useState } from 'react';
import { resolveAgentURI } from '../data/metadata';
import type { RegistrationFile } from '../data/types';

type Resolved = { uri: string; file: RegistrationFile | null };

/**
 * Registration file behind an agent URI; undefined while it is being fetched.
 * Pass `known` when the source already resolved it (`undefined` means "resolve it").
 */
export function useRegistrationFile(
  uri: string | null | undefined,
  known?: RegistrationFile | null
): RegistrationFile | null | undefined {
  const [resolved, setResolved] = useState<Resolved>();

  useEffect(() => {
    if (known !== undefined || !uri) return undefined;

    let live = true;

    void resolveAgentURI(uri).then((file) => {
      if (live) setResolved({ uri, file });
    });

    return () => {
      live = false;
    };
  }, [uri, known]);

  if (known !== undefined) return known;

  if (!uri) return null;

  return resolved?.uri === uri ? resolved.file : undefined;
}
