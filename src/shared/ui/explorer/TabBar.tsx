import { useNavigate } from '@tanstack/react-router';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';

export type Tab = {
  id: string;
  label: string;
  icon?: LucideIcon;
  count?: number;
  tone?: 'warn' | 'bad';
  panel: ReactNode;
};

type Props = { tabs: Tab[]; label: string };

function askedTab(tabs: Tab[]): string {
  const asked = new URLSearchParams(window.location.search).get('tab');

  return tabs.find((tab) => tab.id === asked)?.id ?? tabs[0]?.id ?? '';
}

/** The open tab lives in `?tab=` so a link reopens the same view. */
export function TabBar({ tabs, label }: Props) {
  const [current, setCurrent] = useState(() => askedTab(tabs));
  const stripRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    function sync() {
      setCurrent(askedTab(tabs));
    }

    window.addEventListener('popstate', sync);

    return () => window.removeEventListener('popstate', sync);
  }, [tabs]);

  useEffect(() => {
    const strip = stripRef.current;
    const active = document.getElementById(`tab-${current}`);

    if (!strip || !active) return;

    const stripRect = strip.getBoundingClientRect();
    const activeRect = active.getBoundingClientRect();

    strip.scrollLeft +=
      activeRect.left - stripRect.left - (strip.clientWidth - activeRect.width) / 2;
  }, [current]);

  function select(id: string) {
    if (!tabs.some((tab) => tab.id === id)) return;
    setCurrent(id);
    void navigate({
      to: '.',
      search: (prev) => ({ ...prev, tab: id === tabs[0]?.id ? undefined : id }),
      replace: true,
      resetScroll: false,
    });
  }

  return (
    <div className="tabs">
      <div ref={stripRef} className="tabbar" role="tablist" aria-label={label}>
        {tabs.map((tab) => {
          const Icon = tab.icon;

          return (
            <button
              key={tab.id}
              id={`tab-${tab.id}`}
              type="button"
              role="tab"
              className="tab"
              data-state={tab.id === current ? 'active' : 'inactive'}
              aria-selected={tab.id === current}
              aria-controls={`panel-${tab.id}`}
              onClick={() => select(tab.id)}
            >
              {Icon ? (
                <Icon className="tab-icon" size={14} strokeWidth={2} aria-hidden="true" />
              ) : null}
              {tab.label}
              {tab.count !== undefined ? (
                <span className={`tab-count${tab.tone ? ` ${tab.tone}` : ''}`}>{tab.count}</span>
              ) : null}
            </button>
          );
        })}
      </div>
      {tabs.map((tab) => (
        <div
          key={tab.id}
          id={`panel-${tab.id}`}
          className="tabpanel"
          data-state={tab.id === current ? 'active' : 'inactive'}
          role="tabpanel"
          aria-labelledby={`tab-${tab.id}`}
          hidden={tab.id !== current}
        >
          {tab.panel}
        </div>
      ))}
    </div>
  );
}
