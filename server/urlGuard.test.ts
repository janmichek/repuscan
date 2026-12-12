import { describe, expect, it } from 'vitest';
import { blockedAddress, blockedHost, blockedUrl } from './urlGuard';

describe('blockedHost', () => {
  it('blocks local names and private IPv4 ranges', () => {
    for (const host of [
      'localhost',
      'app.local',
      '127.0.0.1',
      '10.1.2.3',
      '192.168.0.1',
      '169.254.1.1',
    ]) {
      expect(blockedHost(host)).toBe(true);
    }
  });

  it('blocks IPv6 and leaves public hosts alone', () => {
    expect(blockedHost('[::1]')).toBe(true);
    expect(blockedHost('example.com')).toBe(false);
    expect(blockedHost('8.8.8.8')).toBe(false);
    expect(blockedHost('metadata.google.internal')).toBe(true);
    expect(blockedHost('2130706433')).toBe(true);
    expect(blockedHost('0x7f000001')).toBe(true);
    expect(blockedHost('017700000001')).toBe(true);
    expect(blockedHost('intranet')).toBe(true);
  });

  it('normalizes trailing dots so localhost. is not a public name', () => {
    expect(blockedHost('localhost.')).toBe(true);
    expect(blockedHost('app.local.')).toBe(true);
    expect(blockedHost('metadata.google.internal.')).toBe(true);
    expect(blockedHost('...')).toBe(true);
    expect(blockedHost('.')).toBe(true);
    expect(blockedHost('example.com.')).toBe(false);
  });
});

describe('blockedAddress', () => {
  it('classifies resolver output instead of user input', () => {
    expect(blockedAddress('10.1.2.3')).toBe(true);
    expect(blockedAddress('93.184.216.34')).toBe(false);
    expect(blockedAddress('2606:4700::6810:84e5')).toBe(false);
    expect(blockedAddress('::1')).toBe(true);
    expect(blockedAddress('fe80::1')).toBe(true);
    expect(blockedAddress('fc00::1')).toBe(true);
    expect(blockedAddress('2001:db8::1')).toBe(true);
    expect(blockedAddress('::ffff:8.8.8.8')).toBe(false);
    expect(blockedAddress('::ffff:127.0.0.1')).toBe(true);
  });

  it('fails closed on output that is not an address', () => {
    expect(blockedAddress('not-an-address')).toBe(true);
    expect(blockedAddress('')).toBe(true);
    expect(blockedAddress('example.com')).toBe(true);
  });

  it('fails closed on malformed literals', () => {
    for (const address of [
      '::1.2.3',
      '::1.2.3.999',
      '::gggg',
      '1::2::3',
      '2606:4700:0:0:0:0:0:0:1',
      '1:2:3:4:5:6:7:8::9',
      '1:2:3:4:5:6:7:8::',
    ]) {
      expect(blockedAddress(address)).toBe(true);
    }
  });

  it('does not mistake a non-mapped address for IPv4-mapped', () => {
    expect(blockedAddress('::1:2:3')).toBe(false);
  });
});

describe('blockedUrl', () => {
  it('defaults to https only for the relay', () => {
    expect(blockedUrl(new URL('http://example.com'))).toBe(true);
    expect(blockedUrl(new URL('https://example.com'))).toBe(false);
  });

  it('accepts http when the probe allows it', () => {
    expect(blockedUrl(new URL('http://example.com'), ['http:', 'https:'])).toBe(false);
    expect(blockedUrl(new URL('http://127.0.0.1'), ['http:', 'https:'])).toBe(true);
  });
});
