import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { AgentAvatar } from './AgentAvatar';
import { buildAvatarArt } from './avatarArt';

function starPathCount(root: ParentNode | null): number {
  return [...(root?.querySelectorAll('path') ?? [])].filter(
    (path) => path.getAttribute('d')?.match(/[ML]/g)?.length === 10
  ).length;
}

describe('AgentAvatar', () => {
  it('draws a comet and stars in the generated large pattern', () => {
    const art = buildAvatarArt('8453:1');
    const { container } = render(<AgentAvatar large label="Atlas Broker" seed="8453:1" />);
    const pattern = container.querySelector('.pattern');

    expect(pattern).toBeTruthy();
    expect(starPathCount(pattern)).toBe(art.stars.length);
    expect(pattern?.querySelectorAll('line')).toHaveLength(0);
    expect(pattern?.querySelector('.avatar-comet')).toBeTruthy();
    expect(pattern?.querySelector('pattern')).toBeTruthy();
  });

  it('draws a compact starfield in the small glyph', () => {
    const art = buildAvatarArt('8453:1');
    const { container } = render(<AgentAvatar label="Atlas Broker" seed="8453:1" />);
    const glyph = container.querySelector('.avatar-glyph-art');

    expect(glyph).toBeTruthy();
    expect(starPathCount(glyph)).toBe(art.stars.filter((star) => star.compact).length);
    expect(glyph?.querySelector('.avatar-comet')).toBeTruthy();
    expect(glyph?.querySelector('pattern')).toBeTruthy();
  });

  it('keeps the initial letter over the generated star art', () => {
    const { container } = render(<AgentAvatar label="atlas" seed="8453:1" />);

    expect(container.querySelector('.avatar-art .glyph')?.textContent).toBe('A');
  });
});
