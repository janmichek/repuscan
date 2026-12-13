import { readFileSync } from 'node:fs';
import { describe, expect, test } from 'vitest';

type Rule = {
  selectors: string[];
  declarations: Record<string, string>;
  maxWidth: number | undefined;
  order: number;
};

function stripComments(css: string): string {
  return css.replace(/\/\*[\s\S]*?\*\//g, '');
}

function blockEnd(css: string, open: number): number {
  let depth = 0;

  for (let index = open; index < css.length; index++) {
    if (css[index] === '{') depth++;
    else if (css[index] === '}') {
      depth--;

      if (depth === 0) return index;
    }
  }

  return css.length;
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

function parseFlat(body: string, maxWidth: number | undefined, start: number): Rule[] {
  const rules: Rule[] = [];
  let order = start;
  let index = 0;

  while (index < body.length) {
    const open = body.indexOf('{', index);

    if (open === -1) break;

    const prelude = body.slice(index, open).trim();
    const close = blockEnd(body, open);

    if (!prelude.startsWith('@')) {
      rules.push({
        selectors: prelude
          .split(',')
          .map((selector) => selector.trim())
          .filter(Boolean),
        declarations: declarations(body.slice(open + 1, close)),
        maxWidth,
        order,
      });
      order++;
    }

    index = close + 1;
  }

  return rules;
}

function parseSheet(css: string, start: number): Rule[] {
  const rules: Rule[] = [];
  let order = start;
  let index = 0;

  while (index < css.length) {
    const open = css.indexOf('{', index);

    if (open === -1) break;

    const prelude = css.slice(index, open).trim();
    const close = blockEnd(css, open);

    if (prelude.startsWith('@media')) {
      const maxWidth = /max-width:\s*(\d+)px/.exec(prelude)?.[1];

      if (maxWidth !== undefined) {
        const nested = parseFlat(css.slice(open + 1, close), Number(maxWidth), order);
        rules.push(...nested);
        order += nested.length;
      }
    } else if (!prelude.startsWith('@')) {
      rules.push({
        selectors: prelude
          .split(',')
          .map((selector) => selector.trim())
          .filter(Boolean),
        declarations: declarations(css.slice(open + 1, close)),
        maxWidth: undefined,
        order,
      });
      order++;
    }

    index = close + 1;
  }

  return rules;
}

function loadRules(): Rule[] {
  const sheets = ['classic.css', 'styles/chrome.css'].map((name) =>
    stripComments(readFileSync(`src/shared/lib/explorer/${name}`, 'utf8'))
  );
  const rules: Rule[] = [];
  let order = 0;

  for (const sheet of sheets) {
    const parsed = parseSheet(sheet, order);
    rules.push(...parsed);
    order += parsed.length;
  }

  return rules;
}

function effectiveFrom(rules: Rule[], viewport: number, selector: string): Record<string, string> {
  const merged: Record<string, string> = {};

  for (const rule of [...rules].sort((left, right) => left.order - right.order)) {
    if (rule.maxWidth !== undefined && rule.maxWidth < viewport) continue;

    if (rule.selectors.includes(selector)) Object.assign(merged, rule.declarations);
  }

  return merged;
}

function pixels(value: string | undefined): number {
  const match = /^(-?\d+(?:\.\d+)?)px$/.exec(value?.trim() ?? '');

  return match?.[1] === undefined ? Number.NaN : Number(match[1]);
}

function paddingRight(rule: Record<string, string>): number {
  if (rule['padding-right'] !== undefined) return pixels(rule['padding-right']);

  const inline = rule['padding-inline']?.split(/\s+/);

  if (inline && inline.length > 0) return pixels(inline.at(-1));

  const padding = rule['padding']?.split(/\s+/);

  if (padding && padding.length > 0) return pixels(padding.length > 1 ? padding[1] : padding[0]);

  return Number.NaN;
}

function fadeWidth(mask: string | undefined): number {
  const match = /calc\(100% - (\d+)px\)/.exec(mask ?? '');

  return Number.parseInt(match?.[1] ?? '', 10);
}

function maskWidths(rule: Record<string, string>): number[] {
  return [fadeWidth(rule['mask-image']), fadeWidth(rule['-webkit-mask-image'])].filter((width) =>
    Number.isFinite(width)
  );
}

const rules = loadRules();

describe('classic.css parser', () => {
  test('resolves base rules, selector lists and comments', () => {
    const fixture = stripComments(`
      /* base */
      .nav, .other { padding-right: 12px; }
      @media (max-width: 700px) {
        /* compact */
        .nav { padding-right: 20px; }
      }
    `);
    const parsed = parseSheet(fixture, 0);

    expect(effectiveFrom(parsed, 701, '.nav')['padding-right']).toBe('12px');
    expect(effectiveFrom(parsed, 700, '.nav')['padding-right']).toBe('20px');
    expect(effectiveFrom(parsed, 700, '.other')['padding-right']).toBe('12px');
  });
});

describe.each([1180, 760, 640])('merged nav cascade at %ipx', (viewport) => {
  test('reserves and fades the full topbar overlay at this breakpoint', () => {
    const nav = effectiveFrom(rules, viewport, '.nav');
    const overlay = effectiveFrom(rules, viewport, '.topbar::after');
    const overlayWidth = pixels(overlay['width']);

    expect(overlayWidth).toBe(78);
    expect(paddingRight(nav)).toBeGreaterThanOrEqual(overlayWidth);
    expect(maskWidths(nav)).toEqual([overlayWidth, overlayWidth]);
  });
});
