import { Link } from '@tanstack/react-router';
import { Info } from 'lucide-react';

type Props = {
  hash: string;
  label: string;
};

/** Section-header docs shortcut: an info glyph instead of a blue text link. */
export function SectionInfoLink({ hash, label }: Props) {
  return (
    <Link to="/docs" hash={hash} className="section-info" aria-label={`${label} — opens the docs`}>
      <Info size={13} strokeWidth={2} aria-hidden="true" />
    </Link>
  );
}
