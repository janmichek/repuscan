import { Link } from '@tanstack/react-router';
import { formatPercent, type MetadataCloneGroup } from '../../../shared/lib/explorer';

export function OwnerClonePanel({ groups, slug }: { groups: MetadataCloneGroup[]; slug: string }) {
  if (groups.length === 0) return null;

  return (
    <section className="panel owner-clones">
      <h3>Registration clones</h3>
      <p className="muted note">
        These agents share at least 80% of the words in their registration text. A shared template
        is common for platforms; identical files from one owner are worth a closer look.
      </p>
      <ul className="groups">
        {groups.slice(0, 10).map((group) => (
          <li key={group.tokenIds.map((id) => id.toString()).join('-')} className="lookalike-group">
            <header className="lookalike-head">
              <div>
                <div className="lookalike-heading">
                  <h4>{group.tokenIds.length} agents</h4>
                  <span className="lookalike-overlap">
                    {formatPercent(group.similarity)} overlap
                  </span>
                </div>
                {group.shared.length ? (
                  <p className="muted lookalike-meta">
                    Shared words: {group.shared.slice(0, 8).join(', ')}
                  </p>
                ) : null}
              </div>
            </header>
            <div className="lookalike-agents">
              {group.tokenIds.map((tokenId) => (
                <Link
                  key={tokenId.toString()}
                  to="/agents/$slug/$id"
                  params={{ slug, id: tokenId.toString() }}
                  className="chip"
                >
                  #{tokenId.toString()}
                </Link>
              ))}
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
