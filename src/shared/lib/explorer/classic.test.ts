import { readFileSync } from 'node:fs';
import { describe, expect, test } from 'vitest';

const css = readFileSync('src/shared/lib/explorer/classic.css', 'utf8');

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

function rulesFor(selector: string): Record<string, string>[] {
  return [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)]
    .filter((match) => match[1]?.trim() === selector)
    .map((match) => declarations(match[2] ?? ''));
}

describe('classic.css nav fade', () => {
  test('reserves at least the full topbar overlay width at the 1180px breakpoint', () => {
    const overlays = rulesFor('.topbar::after')
      .map((rule) => Number.parseInt(rule['width'] ?? '', 10))
      .filter((width) => Number.isFinite(width));
    const paddings = rulesFor('.nav')
      .map((rule) => Number.parseInt(rule['padding-right'] ?? '', 10))
      .filter((width) => Number.isFinite(width));

    expect(overlays.length).toBeGreaterThan(0);
    expect(paddings.length).toBeGreaterThan(0);
    expect(Math.max(...paddings)).toBeGreaterThanOrEqual(Math.max(...overlays));
  });
});
