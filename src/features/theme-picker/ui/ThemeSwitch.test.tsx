import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { ThemeSwitch } from './ThemeSwitch';
import { initTheme, setThemeMode } from '../../../shared/lib/explorer';

afterEach(() => {
  setThemeMode('auto');
});

describe('ThemeSwitch', () => {
  it('offers auto, light and dark and pins the chosen scheme', () => {
    document.head.innerHTML = '<meta name="color-scheme" content="light dark">';
    initTheme();
    render(<ThemeSwitch />);

    expect(screen.getByRole('group', { name: 'Color theme' })).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: 'Light' }));

    expect(document.documentElement.getAttribute('data-theme')).toBe('light');
    expect(localStorage.getItem('repuscan:theme')).toBe('light');

    fireEvent.click(screen.getByRole('button', { name: 'Dark' }));

    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');

    fireEvent.click(screen.getByRole('button', { name: /Auto/ }));

    expect(document.documentElement.hasAttribute('data-theme')).toBe(false);
    expect(localStorage.getItem('repuscan:theme')).toBeNull();
  });
});
