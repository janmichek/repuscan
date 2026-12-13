import { useEffect, useRef } from 'react';
import { Link } from '@tanstack/react-router';

type Props = {
  section: string;
  activeSlug: string;
  listSlug: string;
};

export function TopbarNav({ section, activeSlug, listSlug }: Props) {
  const current = (name: string) => (section === name ? 'page' : undefined);
  const navRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const nav = navRef.current;
    const active = nav?.querySelector<HTMLElement>(`[data-section="${section}"]`);

    if (!nav || !active) return;

    const navRect = nav.getBoundingClientRect();
    const activeRect = active.getBoundingClientRect();

    nav.scrollLeft += activeRect.left - navRect.left - (nav.clientWidth - activeRect.width) / 2;
  }, [section]);

  return (
    <nav className="nav" ref={navRef}>
      <Link
        to="/agents/$slug"
        params={{ slug: activeSlug }}
        data-section="agents"
        data-active={section === 'agents' ? 'true' : undefined}
        aria-current={current('agents')}
      >
        Agents
      </Link>
      <Link
        to="/owners/$slug"
        params={{ slug: listSlug }}
        data-section="owners"
        data-active={section === 'owners' ? 'true' : undefined}
        aria-current={current('owners')}
      >
        Owners
      </Link>
      <Link
        to="/reviewers/$slug"
        params={{ slug: listSlug }}
        data-section="reviewers"
        data-active={section === 'reviewers' ? 'true' : undefined}
        aria-current={current('reviewers')}
      >
        Reviewers
      </Link>
      <Link
        to="/feedbacks/$slug"
        params={{ slug: listSlug }}
        data-section="feedbacks"
        data-active={section === 'feedbacks' ? 'true' : undefined}
        aria-current={current('feedbacks')}
      >
        Feedbacks
      </Link>
      <Link
        to="/network/$slug"
        params={{ slug: activeSlug }}
        data-section="network"
        data-active={section === 'network' ? 'true' : undefined}
        aria-current={current('network')}
      >
        Network health
      </Link>
      <Link
        to="/docs"
        data-section="docs"
        data-active={section === 'docs' ? 'true' : undefined}
        aria-current={current('docs')}
      >
        Docs
      </Link>
    </nav>
  );
}
