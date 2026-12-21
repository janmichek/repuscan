import { useSyncExternalStore } from 'react';
import {
  getThemeSnapshot,
  setThemeMode,
  subscribeTheme,
  type ThemeMode,
  type ThemeScheme,
  type ThemeSnapshot,
} from './theme';

const SERVER_SNAPSHOT: ThemeSnapshot = { mode: 'auto', scheme: 'dark', system: 'dark' };

export function useTheme(): {
  mode: ThemeMode;
  scheme: ThemeScheme;
  system: ThemeScheme;
  setMode: (mode: ThemeMode) => void;
} {
  const snapshot = useSyncExternalStore(subscribeTheme, getThemeSnapshot, () => SERVER_SNAPSHOT);

  return {
    mode: snapshot.mode,
    scheme: snapshot.scheme,
    system: snapshot.system,
    setMode: setThemeMode,
  };
}
