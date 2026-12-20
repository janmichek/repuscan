import { render, screen } from '@testing-library/react';
import { MessageSquareText } from 'lucide-react';
import { describe, expect, test } from 'vitest';
import { PageHeaderTitle } from './PageHeaderTitle';

describe('PageHeaderTitle', () => {
  test('renders the mark on an identicon plate', () => {
    const { container } = render(
      <PageHeaderTitle
        title="Feedbacks"
        description="Every review left on the newest agents."
        icon={MessageSquareText}
        actions={<button type="button">All networks</button>}
      />
    );

    expect(screen.getByRole('heading', { level: 1, name: 'Feedbacks' })).toBeTruthy();
    expect(screen.getByText('Every review left on the newest agents.')).toBeTruthy();

    const plate = container.querySelector('.page-header-icon');

    expect(plate?.querySelector('.page-header-icon-art')).toBeTruthy();
    expect(plate?.querySelector('.page-header-icon-glyph')).toBeTruthy();

    const stars = [...(plate?.querySelectorAll('.page-header-icon-art path') ?? [])].filter(
      (path) => path.getAttribute('d')?.match(/[ML]/g)?.length === 10
    );

    expect(stars).toHaveLength(4);
    expect(screen.getByRole('button', { name: 'All networks' })).toBeTruthy();
  });

  test('renders a custom glyph on the plate for a chain logo', () => {
    const { container } = render(
      <PageHeaderTitle title="Base" description="Every feedback row." mark={<span>logo</span>} />
    );

    const glyph = container.querySelector('.page-header-icon-glyph');

    expect(glyph?.textContent).toBe('logo');
    expect(container.querySelector('.page-header-icon-art')).toBeTruthy();
  });

  test('renders a bare title when there is no mark, description or actions', () => {
    const { container } = render(<PageHeaderTitle title="Network" />);

    expect(screen.getByRole('heading', { level: 1, name: 'Network' })).toBeTruthy();
    expect(container.querySelector('.page-header-icon')).toBeNull();
    expect(container.querySelector('button')).toBeNull();
  });
});
