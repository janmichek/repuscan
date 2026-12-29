import { Monitor, Moon, Sun } from 'lucide-react';
import { useRef, useState } from 'react';
import { useTheme } from '../../../shared/lib/explorer';
import type { ThemeMode } from '../../../shared/lib/explorer';
import { useDismiss } from '../../../shared/ui';

const MODES: ThemeMode[] = ['auto', 'light', 'dark'];

const OPTIONS: Record<ThemeMode, { label: string; Icon: typeof Sun }> = {
  auto: { label: 'Auto', Icon: Monitor },
  light: { label: 'Light', Icon: Sun },
  dark: { label: 'Dark', Icon: Moon },
};

export function ThemeSwitch() {
  const { mode, system, setMode } = useTheme();
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  useDismiss(root, open, () => setOpen(false));

  const current = OPTIONS[mode];
  const CurrentIcon = current.Icon;

  return (
    <div className="select-root theme-switch" ref={root}>
      <button
        type="button"
        className="theme-trigger"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`Color theme: ${current.label}`}
        data-state={open ? 'open' : 'closed'}
        title="Color theme"
        onClick={() => setOpen((next) => !next)}
      >
        <CurrentIcon size={15} aria-hidden="true" />
      </button>
      {open ? (
        <div
          className="select-content theme-menu"
          role="listbox"
          aria-label="Color theme"
          data-state="open"
        >
          <div className="select-viewport">
            {MODES.map((value) => {
              const option = OPTIONS[value];
              const Icon = option.Icon;

              return (
                <button
                  key={value}
                  type="button"
                  className="select-item"
                  role="option"
                  aria-selected={value === mode}
                  aria-label={
                    value === 'auto'
                      ? `${option.label} (follows system, now ${system})`
                      : option.label
                  }
                  onClick={() => {
                    setMode(value);
                    setOpen(false);
                  }}
                >
                  <span className="select-option">
                    <Icon size={14} aria-hidden="true" />
                    {option.label}
                  </span>
                  <span className="select-check" aria-hidden="true">
                    {value === mode ? '✓' : ''}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      ) : null}
    </div>
  );
}
