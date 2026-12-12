import { Link } from '@tanstack/react-router';

type Props = {
  section: string;
  activeSlug: string;
  listSlug: string;
};

export function TopbarNav({ section, activeSlug, listSlug }: Props) {
  const current = (name: string) => (section === name ? 'page' : undefined);

  return (
    <nav className="nav">
      <Link
        to="/agents/$slug"
        params={{ slug: activeSlug }}
        data-active={section === 'agents' ? 'true' : undefined}
        aria-current={current('agents')}
      >
        Agents
      </Link>
      <Link
        to="/owners/$slug"
        params={{ slug: listSlug }}
        data-active={section === 'owners' ? 'true' : undefined}
        aria-current={current('owners')}
      >
        Owners
      </Link>
      <Link
        to="/reviewers/$slug"
        params={{ slug: listSlug }}
        data-active={section === 'reviewers' ? 'true' : undefined}
        aria-current={current('reviewers')}
      >
        Reviewers
      </Link>
      <Link
        to="/feedbacks/$slug"
        params={{ slug: listSlug }}
        data-active={section === 'feedbacks' ? 'true' : undefined}
        aria-current={current('feedbacks')}
      >
        Feedbacks
      </Link>
      <Link
        to="/network/$slug"
        params={{ slug: activeSlug }}
        data-active={section === 'network' ? 'true' : undefined}
        aria-current={current('network')}
      >
        Network health
      </Link>
      <Link
        to="/docs"
        data-active={section === 'docs' ? 'true' : undefined}
        aria-current={current('docs')}
      >
        Docs
      </Link>
    </nav>
  );
}
