import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { ThemeSwitch } from './ThemeSwitch';
import { initTheme, setThemeMode } from '../../../shared/lib/explorer';

afterEach(() => {
  setThemeMode('auto');
});

describe('ThemeSwitch', () => {
  it('keeps the options collapsed behind a single icon and pins the chosen scheme', () => {
    document.head.innerHTML = '<meta name="color-scheme" content="light dark">';
    initTheme();
    render(<ThemeSwitch />);

    const trigger = screen.getByRole('button', { name: /Color theme/ });

    expect(screen.queryByRole('option')).toBeNull();

    fireEvent.click(trigger);

    expect(screen.getByRole('listbox', { name: 'Color theme' })).toBeTruthy();

    fireEvent.click(screen.getByRole('option', { name: 'Light' }));

    expect(document.documentElement.getAttribute('data-theme')).toBe('light');
    expect(localStorage.getItem('repuscan:theme')).toBe('light');
    expect(screen.queryByRole('option')).toBeNull();

    fireEvent.click(trigger);
    fireEvent.click(screen.getByRole('option', { name: 'Dark' }));

    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');

    fireEvent.click(trigger);
    fireEvent.click(screen.getByRole('option', { name: /Auto/ }));

    expect(document.documentElement.hasAttribute('data-theme')).toBe(false);
    expect(localStorage.getItem('repuscan:theme')).toBeNull();
  });
});
