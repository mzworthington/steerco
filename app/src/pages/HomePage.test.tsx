import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { SITE_NAME, SITE_TAGLINE } from '../siteConfig';
import { HomePage } from './HomePage';

afterEach(() => {
  cleanup();
});

describe('HomePage', () => {
  it('renders the product name and tagline', () => {
    render(<HomePage />);
    expect(screen.getByRole('heading', { name: SITE_NAME })).toBeTruthy();
    expect(screen.getByTestId('brand-reveal')).toBeTruthy();
    expect(screen.getByText(SITE_TAGLINE)).toBeTruthy();
  });

  it('lists the workspace features, then the calls to action', () => {
    render(<HomePage />);
    expect(screen.queryByText(/The file stays on this machine/)).toBeNull();
    expect(screen.queryByText(/No account/)).toBeNull();
    const features = screen.getByRole('region', { name: 'In the workspace' });
    const openWorkspace = screen.getByRole('link', { name: /open workspace/i });
    expect(
      features.compareDocumentPosition(openWorkspace) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    for (const name of [
      'Value tree',
      'Team design',
      'Product briefs',
      'Evidence',
      'Decisions',
      'Board pack',
    ]) {
      expect(features.textContent).toContain(name);
    }
  });

  it('links to workspace and product guide', () => {
    render(<HomePage />);
    expect(screen.getByRole('link', { name: /open workspace/i }).getAttribute('href')).toBe(
      '/workspace',
    );
    expect(screen.getByRole('link', { name: /product guide/i }).getAttribute('href')).toBe(
      '/docs/product-guide',
    );
  });
});
