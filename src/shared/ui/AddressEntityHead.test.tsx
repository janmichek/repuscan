import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, test, vi } from 'vitest';
import { publishConnectedWallet, publishWalletState } from '../lib/explorer';
import { AddressEntityHead } from './AddressEntityHead';

const ADDRESS = '0x1234567890abcdef1234567890abcdef12345678';

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  publishWalletState({
    status: 'disconnected',
    address: undefined,
    chainId: undefined,
    error: undefined,
  });
});

function renderHead() {
  render(
    <AddressEntityHead
      address={ADDRESS}
      chainId={8453}
      chainName="Base"
      kind="owner"
      roleLabel="Owner"
    />
  );
}

describe('AddressEntityHead', () => {
  test('hides the star while signed out', () => {
    renderHead();

    expect(screen.getByText('0x1234…5678')).toBeTruthy();
    expect(screen.getByText(/Owner on Base/)).toBeTruthy();
    expect(screen.queryByRole('button', { name: /Star/ })).toBeNull();
  });

  test('accepts a star click for a connected wallet', () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => Response.json({ items: [] }))
    );
    publishConnectedWallet('0x1111111111111111111111111111111111111111', 8453);

    renderHead();

    fireEvent.click(screen.getByRole('button', { name: /Star/ }));

    expect(screen.getByRole('button', { name: /Starred/ }).getAttribute('aria-pressed')).toBe(
      'true'
    );
  });
});
