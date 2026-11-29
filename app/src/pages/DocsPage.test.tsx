import { cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { DocsPage } from './DocsPage';

vi.mock('../components/MermaidPreview', () => ({
  MermaidPreview: ({ code }: { code: string }) => <div data-testid="docs-mermaid">{code}</div>,
}));

function stubMatchMedia(lgUp: boolean) {
  window.matchMedia = ((query: string) => ({
    matches: lgUp ? query.includes('min-width: 1024px') : false,
    media: query,
    onchange: null,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
    dispatchEvent: () => false,
  })) as typeof window.matchMedia;
}

afterEach(() => {
  cleanup();
  window.history.replaceState({}, '', '/');
  stubMatchMedia(true);
  document.body.style.overflow = '';
});

describe('DocsPage mermaid fences', () => {
  it('renders ADR mermaid blocks via MermaidPreview', async () => {
    window.history.replaceState({}, '', '/docs/adrs/0002-tech-stack');
    render(<DocsPage />);

    await waitFor(() => {
      expect(screen.getByTestId('docs-mermaid')).toBeInTheDocument();
    });
    expect(screen.getByTestId('docs-mermaid').textContent).toContain('flowchart LR');
    expect(screen.queryByText(/```mermaid/)).not.toBeInTheDocument();
  });
});

describe('DocsPage design system', () => {
  it('renders the live showcase inside the docs shell', () => {
    window.history.replaceState({}, '', '/docs/design-system');
    render(<DocsPage />);

    expect(screen.getByTestId('docs')).toBeTruthy();
    expect(screen.getByTestId('design-system')).toBeTruthy();
    expect(screen.getByRole('navigation', { name: 'Build & ops' })).toBeTruthy();
    expect(screen.getByRole('heading', { level: 1, name: 'Design system' })).toBeTruthy();
  });
});

describe('DocsPage decision links', () => {
  it('opens ADR 0010 from the index without a markdown address', () => {
    window.history.replaceState({}, '', '/docs/adrs');
    render(<DocsPage />);

    const decision = screen.getByRole('link', { name: /^0010$/ });
    const href = decision.getAttribute('href');
    expect(href).toBe('/docs/adrs/0010-backstage-group-export-writeback');
    expect(href?.endsWith('.md')).toBe(false);
    decision.focus();
    expect(decision).toHaveFocus();

    cleanup();
    window.history.replaceState({}, '', href ?? '/');
    render(<DocsPage />);

    expect(
      screen.getByRole('heading', {
        level: 1,
        name: '0010. Export Backstage Group definitions and contribute to Backstage graph',
      }),
    ).toBeTruthy();
    expect(screen.queryByRole('heading', { level: 1, name: 'SteerCo' })).toBeNull();
  });

  it('opens ADR 0001 from the index instead of the overview', () => {
    window.history.replaceState({}, '', '/docs/adrs');
    render(<DocsPage />);

    const decision = screen.getByRole('link', { name: /^0001$/ });
    const href = decision.getAttribute('href');
    expect(href).toBe('/docs/adrs/0001-cloudflare-pages-pulumi-wrangler');
    expect(href?.endsWith('.md')).toBe(false);
    decision.focus();
    expect(decision).toHaveFocus();

    cleanup();
    window.history.replaceState({}, '', href ?? '/');
    render(<DocsPage />);

    expect(
      screen.getByRole('heading', {
        level: 1,
        name: '0001. Cloudflare Pages static hosting with Pulumi and Wrangler',
      }),
    ).toBeTruthy();
    expect(screen.queryByRole('heading', { level: 1, name: 'SteerCo' })).toBeNull();
    expect(screen.queryByText(/steering workspace/i)).toBeNull();
  });
});

describe('DocsPage missing documents', () => {
  it('says an unpublished address is missing instead of showing the overview', () => {
    window.history.replaceState({}, '', '/docs/roadmap.md');
    render(<DocsPage />);

    const missing = screen.getByRole('heading', { level: 1, name: 'This page is missing' });
    expect(missing).toHaveFocus();
    expect(screen.queryByRole('heading', { level: 1, name: 'SteerCo' })).toBeNull();
    expect(screen.queryByText(/steering workspace/i)).toBeNull();
  });

  it('opens a published decision when the address still ends in .md', async () => {
    window.history.replaceState({}, '', '/docs/adrs/0010-backstage-group-export-writeback.md');
    render(<DocsPage />);

    expect(
      await screen.findByRole('heading', {
        level: 1,
        name: '0010. Export Backstage Group definitions and contribute to Backstage graph',
      }),
    ).toBeTruthy();
    expect(window.location.pathname).toBe('/docs/adrs/0010-backstage-group-export-writeback');
    expect(screen.queryByRole('heading', { level: 1, name: 'This page is missing' })).toBeNull();
    expect(screen.queryByRole('heading', { level: 1, name: 'SteerCo' })).toBeNull();
  });
});

describe('DocsPage mobile navigation', () => {
  it('opens the documentation drawer from the mobile bar', async () => {
    const user = userEvent.setup();
    stubMatchMedia(false);

    window.history.replaceState({}, '', '/docs');
    render(<DocsPage />);

    expect(screen.getByTestId('docs-mobile-bar')).toBeTruthy();
    const toggle = screen.getByTestId('nav-drawer-toggle');
    const drawer = screen.getByTestId('docs-nav-drawer');
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
    expect(drawer.className).not.toContain('is-open');

    await user.click(toggle);
    expect(toggle.getAttribute('aria-expanded')).toBe('true');
    expect(drawer.className).toContain('is-open');
    expect(screen.getByRole('navigation', { name: 'Build & ops' })).toBeTruthy();
  });
});
