import { readFileSync } from 'node:fs';
import { describe, expect, test } from 'vitest';

const css = readFileSync('src/shared/lib/explorer/classic.css', 'utf8');

type MediaBlock = { width: number; body: string };

function mediaBlocks(): MediaBlock[] {
  const blocks: MediaBlock[] = [];
  const open = /@media \(max-width: (\d+)px\) \{/g;
  let match: RegExpExecArray | null;

  while ((match = open.exec(css))) {
    const width = Number(match[1]);
    const start = open.lastIndex;
    let depth = 1;
    let index = start;

    for (; index < css.length && depth > 0; index++) {
      if (css[index] === '{') depth++;
      else if (css[index] === '}') depth--;
    }

    blocks.push({ width, body: css.slice(start, index - 1) });
    open.lastIndex = index;
  }

  return blocks;
}

function declarations(body: string): Record<string, string> {
  return Object.fromEntries(
    body
      .split(';')
      .map((entry) => entry.trim())
      .filter(Boolean)
      .map((entry) => {
        const [property = '', ...rest] = entry.split(':');

        return [property.trim(), rest.join(':').trim()];
      })
  );
}

function effective(viewport: number, selector: string): Record<string, string> {
  const merged: Record<string, string> = {};
  const lower = viewport;

  for (const block of mediaBlocks()) {
    if (block.width < lower) continue;

    for (const rule of block.body.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
      if (rule[1]?.trim() === selector) Object.assign(merged, declarations(rule[2] ?? ''));
    }
  }

  return merged;
}

function fadeWidth(mask: string | undefined): number {
  const match = /calc\(100% - (\d+)px\)/.exec(mask ?? '');

  return Number.parseInt(match?.[1] ?? '', 10);
}

describe.each([1180, 760, 640])('classic.css nav fade at %ipx', (viewport) => {
  test('reserves and fades the full topbar overlay at this breakpoint', () => {
    const nav = effective(viewport, '.nav');
    const overlay = effective(viewport, '.topbar::after');
    const overlayWidth = Number.parseInt(overlay['width'] ?? '', 10);

    expect(overlayWidth).toBe(78);
    expect(Number.parseInt(nav['padding-right'] ?? '', 10)).toBeGreaterThanOrEqual(overlayWidth);
    expect(fadeWidth(nav['mask-image'])).toBe(overlayWidth);
    expect(fadeWidth(nav['-webkit-mask-image'])).toBe(overlayWidth);
  });
});
