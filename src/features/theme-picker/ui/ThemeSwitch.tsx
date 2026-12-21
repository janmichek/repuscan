import { Monitor, Moon, Sun } from 'lucide-react';
import { useTheme } from '../../../shared/lib/explorer';
import type { ThemeMode } from '../../../shared/lib/explorer';

const OPTIONS: { value: ThemeMode; label: string; Icon: typeof Sun }[] = [
  { value: 'auto', label: 'Auto', Icon: Monitor },
  { value: 'light', label: 'Light', Icon: Sun },
  { value: 'dark', label: 'Dark', Icon: Moon },
];

export function ThemeSwitch() {
  const { mode, system, setMode } = useTheme();

  return (
    <div className="segmented theme-switch" role="group" aria-label="Color theme">
      {OPTIONS.map(({ value, label, Icon }) => (
        <button
          key={value}
          type="button"
          className="segment"
          data-state={value === mode ? 'on' : 'off'}
          aria-pressed={value === mode}
          aria-label={value === 'auto' ? `${label} (follows system, now ${system})` : label}
          title={`${label} theme`}
          onClick={() => setMode(value)}
        >
          <Icon size={14} aria-hidden="true" />
        </button>
      ))}
    </div>
  );
}
