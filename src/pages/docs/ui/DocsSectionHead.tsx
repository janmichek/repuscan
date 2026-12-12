import type { ReactNode } from 'react';

type Props = {
  title: string;
  intro?: ReactNode;
};

/** Section opener, mirroring the reference-style methodology docs. */
export function DocsSectionHead({ title, intro }: Props) {
  return (
    <>
      <h2>{title}</h2>
      {intro ? <p className="docs-section-intro">{intro}</p> : null}
    </>
  );
}
