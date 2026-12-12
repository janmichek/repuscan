import { describe, expect, it } from 'vitest';
import { blockedResolvedUrl, systemResolver } from './dnsGuard';
import { blockedAddress } from './urlGuard';

const PUBLIC_V6 = '2606:4700::6810:84e5';

describe('blockedResolvedUrl', () => {
  it('resolves the system name for a local test host', async () => {
    const addresses = await systemResolver('localhost');

    expect(addresses.length).toBeGreaterThan(0);
    expect(addresses.some((address) => blockedAddress(address))).toBe(true);
  });

  it('allows a public address and blocks a private one', async () => {
    await expect(
      blockedResolvedUrl(new URL('https://example.com/a'), async () => ['93.184.216.34'])
    ).resolves.toBe(false);
    await expect(
      blockedResolvedUrl(new URL('https://localtest.me/a'), async () => ['127.0.0.1'])
    ).resolves.toBe(true);
  });

  it('allows a dual-stack host when every answer is public', async () => {
    await expect(
      blockedResolvedUrl(new URL('https://ipfs.io/a'), async () => ['52.3.158.184', PUBLIC_V6])
    ).resolves.toBe(false);
  });

  it('allows an IPv6-only answer', async () => {
    await expect(
      blockedResolvedUrl(new URL('https://example.com/a'), async () => [PUBLIC_V6])
    ).resolves.toBe(false);
  });

  it('blocks a dual-stack host when any answer is private', async () => {
    await expect(
      blockedResolvedUrl(new URL('https://example.com/a'), async () => ['52.3.158.184', 'fe80::1'])
    ).resolves.toBe(true);
  });

  it('blocks private and special IPv6 ranges', async () => {
    for (const address of [
      '::',
      '::1',
      'fc00::1',
      'fd12:3456::1',
      'fe80::1',
      'ff02::1',
      '2001:db8::1',
      '64:ff9b::808:808',
      '::ffff:127.0.0.1',
      '::ffff:10.0.0.1',
    ]) {
      await expect(
        blockedResolvedUrl(new URL('https://example.com/a'), async () => [address])
      ).resolves.toBe(true);
    }
  });

  it('fails closed when DNS fails or returns nothing', async () => {
    await expect(
      blockedResolvedUrl(new URL('https://example.com/a'), async () => {
        throw new Error('dns down');
      })
    ).resolves.toBe(true);
    await expect(
      blockedResolvedUrl(new URL('https://example.com/a'), async () => [])
    ).resolves.toBe(true);
  });

  it('fails closed when DNS does not answer within the budget', async () => {
    await expect(
      blockedResolvedUrl(
        new URL('https://example.com/a'),
        () => new Promise(() => {}),
        ['https:'],
        5
      )
    ).resolves.toBe(true);
  });

  it('rejects reserved hosts without asking DNS', async () => {
    let called = false;

    await expect(
      blockedResolvedUrl(new URL('https://127.0.0.1/a'), async () => {
        called = true;

        return ['93.184.216.34'];
      })
    ).resolves.toBe(true);
    expect(called).toBe(false);
  });
});
