import { readFile } from 'node:fs/promises';
import { describe, expect, test } from 'vitest';
import { z } from 'zod';
import { createApp } from './app';
import { CONTENT_SECURITY_POLICY, SECURITY_HEADERS } from './securityHeaders';

const vercelConfigSchema = z.object({
  headers: z.array(
    z.object({
      source: z.string(),
      headers: z.array(z.object({ key: z.string(), value: z.string() })),
    })
  ),
});

describe('security headers', () => {
  test('applies the policy to API responses', async () => {
    const response = await createApp().request('/api/reputation/spec');

    expect(response.status).toBe(200);
    expect(response.headers.get('content-security-policy')).toBe(CONTENT_SECURITY_POLICY);
    expect(response.headers.get('x-frame-options')).toBe('DENY');
    expect(response.headers.get('referrer-policy')).toBe('strict-origin-when-cross-origin');
    expect(response.headers.get('permissions-policy')).toBe(
      'camera=(), microphone=(), geolocation=()'
    );
    expect(response.headers.get('x-content-type-options')).toBe('nosniff');
  });

  test('keeps vercel.json in sync with the Hono middleware', async () => {
    const config = vercelConfigSchema.parse(JSON.parse(await readFile('vercel.json', 'utf8')));

    const headers = new Map(
      config.headers
        .flatMap((entry) => entry.headers)
        .map((header) => [header.key.toLowerCase(), header.value])
    );

    for (const [name, value] of Object.entries(SECURITY_HEADERS)) {
      expect(headers.get(name)).toBe(value);
    }
  });
});
