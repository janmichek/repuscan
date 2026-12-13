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

function sides(values: string[]): Record<string, string> {
  const top = values[0] ?? '0';

  if (values.length === 1)
    return { 'padding-top': top, 'padding-right': top, 'padding-bottom': top, 'padding-left': top };

  if (values.length === 2) {
    const right = values[1] ?? top;

    return {
      'padding-top': top,
      'padding-right': right,
      'padding-bottom': top,
      'padding-left': right,
    };
  }

  const right = values[1] ?? top;
  const bottom = values[2] ?? top;

  if (values.length === 3) {
    return {
      'padding-top': top,
      'padding-right': right,
      'padding-bottom': bottom,
      'padding-left': right,
    };
  }

  return {
    'padding-top': top,
    'padding-right': right,
    'padding-bottom': bottom,
    'padding-left': values[3] ?? right,
  };
}

function declarations(body: string): Record<string, string> {
  const style: Record<string, string> = {};

  for (const entry of body.split(';')) {
    const trimmed = entry.trim();

    if (!trimmed) continue;

    const [property = '', ...rest] = trimmed.split(':');
    const name = property.trim();
    const value = rest.join(':').trim();
    const inline = value.split(/\s+/);

    if (name === 'padding') {
      Object.assign(style, sides(inline));
    } else if (name === 'padding-inline') {
      const start = inline[0] ?? '0';

      Object.assign(style, { 'padding-left': start, 'padding-right': inline[1] ?? start });
    } else if (name === 'padding-block') {
      const start = inline[0] ?? '0';

      Object.assign(style, { 'padding-top': start, 'padding-bottom': inline[1] ?? start });
    } else {
      style[name] = value;
    }
  }

  return style;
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
  return pixels(rule['padding-right']);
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

  test('lets a later padding-inline override an earlier padding-right', () => {
    const parsed = parseSheet(
      '.nav { padding-right: 64px; } @media (max-width: 700px) { .nav { padding-inline: 18px; } }',
      0
    );

    expect(effectiveFrom(parsed, 700, '.nav')['padding-right']).toBe('18px');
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
