import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { openWorkspaceFromYaml } from '../application/openWorkspace';
import { applyAddOrganisationTeam } from '../application/presentOrganisation';
import { WorkspaceSessionProvider, sessionWithBaseline } from '../workspace/WorkspaceSession';
import { OrganisationPage } from './OrganisationPage';

const setLocation = vi.fn();

vi.mock('wouter', async () => {
  const actual = await vi.importActual<typeof import('wouter')>('wouter');
  return {
    ...actual,
    useLocation: () => ['/workspace/organisation', setLocation] as const,
    Link: ({
      href,
      children,
      className,
    }: {
      href: string;
      children: React.ReactNode;
      className?: string;
    }) => (
      <a href={href} className={className}>
        {children}
      </a>
    ),
  };
});

const fixtureDir = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '../../packages/core/fixtures',
);
const sampleYaml = readFileSync(path.join(fixtureDir, 'steertree.sample.yaml'), 'utf8');

function seedSession(spec: Parameters<typeof sessionWithBaseline>[0], label = 'sample') {
  sessionStorage.setItem(
    'steerco.workspace-session',
    JSON.stringify(sessionWithBaseline(spec, 'sample', label)),
  );
}

afterEach(() => {
  cleanup();
  setLocation.mockReset();
  sessionStorage.clear();
});

/** Keyboard delay off — DnD + graph make default typing too slow for CI's 5s budget. */
function setupUser() {
  return userEvent.setup({ delay: null });
}

async function selectTeamNode(user: ReturnType<typeof setupUser>, teamId: string) {
  await user.click(screen.getByTestId(`organisation-flow-select-${teamId}`));
}

describe('OrganisationPage', { timeout: 15_000 }, () => {
  it('defaults to as-is interaction graph with team side panel', async () => {
    const user = setupUser();
    const opened = openWorkspaceFromYaml(sampleYaml);
    expect(opened.ok).toBe(true);
    if (!opened.ok) return;

    seedSession(opened.value);

    render(
      <WorkspaceSessionProvider>
        <OrganisationPage />
      </WorkspaceSessionProvider>,
    );

    expect(screen.getByTestId('organisation-page')).toBeTruthy();
    expect(screen.getByRole('heading', { name: /how work is organised/i })).toBeTruthy();
    expect(screen.getByTestId('organisation-view-switch')).toBeTruthy();
    expect(screen.queryByRole('tab', { name: /flow of change/i })).toBeNull();
    expect(screen.queryByTestId('organisation-capacity-board')).toBeNull();
    const today = new Date();
    const todayIso = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
    expect(screen.getByTestId('organisation-as-of')).toBeTruthy();
    expect(screen.getByLabelText(/as-of date/i)).toHaveValue(todayIso);
    expect(screen.getByTestId('organisation-flow-graph')).toBeTruthy();
    expect(screen.getByTestId('organisation-flow-graph-canvas')).toBeTruthy();
    expect(screen.getByTestId('organisation-flow-graph-legend')).toBeTruthy();
    expect(screen.getByTestId('organisation-flow-graph-detail')).toBeTruthy();
    expect(screen.getByText(/select a team to see people/i)).toBeTruthy();
    expect(screen.getByText(/select a team to reveal its relationships/i)).toBeTruthy();
    expect(screen.getByText(/one team provides; another consumes/i)).toBeTruthy();
    expect(screen.getByTestId('organisation-flow-graph-domain')).toBeTruthy();
    expect(screen.getByTestId('organisation-flow-graph-relation-view')).toBeTruthy();
    expect(screen.getByTestId('organisation-flow-relation-depends-on')).toBeChecked();
    expect(screen.getByTestId('organisation-flow-graph-range')).toBeTruthy();
    expect(screen.getByTestId('organisation-flow-range-from')).toHaveValue(todayIso);
    expect(screen.getByTestId('organisation-flow-range-to')).toHaveValue(todayIso);
    expect(screen.queryByTestId('organisation-flow-graph-orient')).toBeNull();
    expect(screen.getByTestId('organisation-flow-expand')).toBeTruthy();
    expect(screen.queryByTestId('organisation-flow-graph-list')).toBeNull();
    expect(screen.getByRole('link', { name: /prepare decision note/i })).toBeTruthy();
    expect(screen.queryByTestId('organisation-add-team-fab')).toBeNull();

    expect(screen.getByTestId('organisation-flow-graph-detail')).toBeTruthy();
    expect(screen.getByTestId('organisation-flow-graph-canvas').parentElement).toHaveAttribute(
      'data-layout',
      'stack',
    );

    await user.click(screen.getByTestId('organisation-flow-expand'));
    expect(screen.getByTestId('organisation-flow-graph')).toHaveAttribute('data-expanded', 'true');
    expect(screen.getByTestId('organisation-flow-graph-canvas').parentElement).toHaveAttribute(
      'data-layout',
      'split',
    );
    await user.click(screen.getByTestId('organisation-flow-expand'));
    expect(screen.getByTestId('organisation-flow-graph')).toHaveAttribute('data-expanded', 'false');
    expect(screen.getByTestId('organisation-flow-graph-canvas').parentElement).toHaveAttribute(
      'data-layout',
      'stack',
    );

    const domainPicker = screen.getByTestId('organisation-flow-graph-domain');
    expect(within(domainPicker).getByText(/commerce/i)).toBeTruthy();
    await user.click(within(domainPicker).getByTestId('organisation-domain-option-Commerce'));
    expect(screen.getByTestId('organisation-flow-graph')).toHaveAttribute(
      'data-domain-focus',
      'true',
    );

    await selectTeamNode(user, 'team_storefront');
    expect(screen.getByTestId('organisation-team-team_storefront')).toBeTruthy();
    expect(screen.getByTestId('organisation-edit-team-team_storefront')).toBeTruthy();
    expect(screen.getByTestId('organisation-flow-graph')).toHaveAttribute('data-focus', 'true');
    expect(screen.getByTestId('organisation-flow-graph')).toHaveAttribute(
      'data-relation-view',
      'depends_on',
    );

    await user.click(screen.getByTestId('organisation-flow-relation-depended-on-by'));
    expect(screen.getByTestId('organisation-flow-graph')).toHaveAttribute(
      'data-relation-view',
      'depended_on_by',
    );
    expect(screen.getByTestId('organisation-flow-relation-depended-on-by')).toBeChecked();

    await user.click(screen.getByRole('button', { name: /^timeline$/i }));
    expect(screen.getByTestId('organisation-timeline')).toBeTruthy();
    expect(screen.getByTestId('organisation-timeline-chart')).toBeTruthy();
    expect(screen.getByTestId('organisation-timeline-capacity')).toBeTruthy();
    expect(screen.getByTestId('organisation-timeline-bands')).toBeTruthy();
    expect(screen.getByTestId('organisation-timeline-events')).toBeTruthy();
    expect(screen.getByTestId('organisation-as-of')).toBeTruthy();
    expect(screen.getByText(/dated events/i)).toBeTruthy();
    expect(screen.getByText(/jordan blake joined storefront/i)).toBeTruthy();
    expect(screen.getByText(/capacity up/i)).toBeTruthy();
  });

  it('surfaces operating-model mismatches', () => {
    const opened = openWorkspaceFromYaml(sampleYaml);
    expect(opened.ok).toBe(true);
    if (!opened.ok) return;

    const withUnfundedTeam = applyAddOrganisationTeam(opened.value, {
      displayName: 'Returns desk',
      role: 'stream_aligned',
    });
    expect(withUnfundedTeam.ok).toBe(true);
    if (!withUnfundedTeam.ok) return;

    seedSession(withUnfundedTeam.value);

    render(
      <WorkspaceSessionProvider>
        <OrganisationPage />
      </WorkspaceSessionProvider>,
    );

    expect(screen.getByTestId('organisation-mismatches')).toBeTruthy();
    expect(screen.getByRole('heading', { name: /operating-model checks/i })).toBeTruthy();
    expect(screen.getByText(/returns desk.*not funding any bet/i)).toBeTruthy();
  });

  it('projects as-is capacity for the selected as-of date without leaving the page', async () => {
    const user = setupUser();
    const opened = openWorkspaceFromYaml(sampleYaml);
    expect(opened.ok).toBe(true);
    if (!opened.ok) return;

    seedSession(opened.value);

    render(
      <WorkspaceSessionProvider>
        <OrganisationPage />
      </WorkspaceSessionProvider>,
    );

    const asOf = screen.getByLabelText(/as-of date/i);
    fireEvent.change(asOf, { target: { value: '2026-03-01' } });
    expect(screen.getByTestId('organisation-point-in-time')).toHaveTextContent('2026-03-01');

    await selectTeamNode(user, 'team_storefront');
    expect(screen.queryByText('Jordan Blake')).toBeNull();

    fireEvent.change(asOf, { target: { value: '2026-06-01' } });
    expect(screen.getByTestId('organisation-point-in-time')).toHaveTextContent('2026-06-01');
    expect(screen.getByText('Jordan Blake')).toBeTruthy();
  });

  it('adds a team by display name and type in one dialog', async () => {
    const user = setupUser();
    const opened = openWorkspaceFromYaml(sampleYaml);
    expect(opened.ok).toBe(true);
    if (!opened.ok) return;

    seedSession(opened.value);

    render(
      <WorkspaceSessionProvider>
        <OrganisationPage />
      </WorkspaceSessionProvider>,
    );

    await user.click(screen.getByTestId('organisation-add-team-cta'));
    const modal = screen.getByRole('dialog', { name: 'Add team' });
    expect(modal).toBeTruthy();
    const typeSelect = within(modal).getByLabelText(/team type/i);
    expect(within(typeSelect).getByRole('option', { name: 'Stream-aligned' })).toBeTruthy();
    expect(within(typeSelect).getByRole('option', { name: 'Platform' })).toBeTruthy();
    expect(within(typeSelect).getByRole('option', { name: 'Enabling' })).toBeTruthy();
    expect(within(typeSelect).getByRole('option', { name: 'Complicated subsystem' })).toBeTruthy();
    await user.type(within(modal).getByLabelText('Display name'), 'Returns desk');
    await user.selectOptions(typeSelect, 'complicated_subsystem');
    await user.selectOptions(
      within(modal).getByTestId('organisation-team-modal-domain'),
      'domain_customer',
    );
    await user.selectOptions(
      within(modal).getByTestId('organisation-team-modal-stream'),
      'stream_returns',
    );
    await user.click(within(modal).getByRole('button', { name: 'Add team' }));

    expect(screen.getByText(/team added/i)).toBeTruthy();
    expect(within(modal).getByRole('heading', { name: /edit team/i })).toBeTruthy();

    const stored = sessionStorage.getItem('steerco.workspace-session');
    const parsed = JSON.parse(stored ?? '{}') as {
      spec: {
        spec: { teams: Array<{ displayName: string; role?: string; streamIds?: string[] }> };
      };
    };
    const created = parsed.spec.spec.teams.find((team) => team.displayName === 'Returns desk');
    expect(created).toBeTruthy();
    expect(created?.role).toBe('complicated_subsystem');
    expect(created?.streamIds).toEqual(['stream_returns']);
  });

  it('discards a draft team when the add-team dialog is cancelled or closed with Escape', async () => {
    const user = setupUser();
    const opened = openWorkspaceFromYaml(sampleYaml);
    expect(opened.ok).toBe(true);
    if (!opened.ok) return;

    const teamCount = opened.value.spec.teams.length;
    seedSession(opened.value);

    render(
      <WorkspaceSessionProvider>
        <OrganisationPage />
      </WorkspaceSessionProvider>,
    );

    await user.click(screen.getByTestId('organisation-add-team-cta'));
    const modal = screen.getByRole('dialog', { name: 'Add team' });
    await user.type(within(modal).getByLabelText('Display name'), 'Ghost team');
    await user.click(within(modal).getByRole('button', { name: 'Cancel' }));
    expect(screen.queryByRole('dialog', { name: 'Add team' })).toBeNull();

    const storedAfterCancel = sessionStorage.getItem('steerco.workspace-session');
    const parsedAfterCancel = JSON.parse(storedAfterCancel ?? '{}') as {
      spec: { spec: { teams: Array<{ displayName: string }> } };
    };
    expect(parsedAfterCancel.spec.spec.teams).toHaveLength(teamCount);
    expect(
      parsedAfterCancel.spec.spec.teams.some((team) => team.displayName === 'Ghost team'),
    ).toBe(false);

    await user.click(screen.getByTestId('organisation-add-team-cta'));
    expect(screen.getByRole('dialog', { name: 'Add team' })).toBeTruthy();
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog', { name: 'Add team' })).toBeNull();
  });

  it('edits a team and can attach a relationship from the modal', async () => {
    const user = setupUser();
    const opened = openWorkspaceFromYaml(sampleYaml);
    expect(opened.ok).toBe(true);
    if (!opened.ok) return;

    seedSession(opened.value);

    render(
      <WorkspaceSessionProvider>
        <OrganisationPage />
      </WorkspaceSessionProvider>,
    );

    await selectTeamNode(user, 'team_storefront');
    await user.click(screen.getByTestId('organisation-edit-team-team_storefront'));
    const modal = screen.getByTestId('organisation-team-modal');
    expect(modal).toBeTruthy();
    expect(within(modal).getByDisplayValue('Storefront experience')).toBeTruthy();

    await user.selectOptions(within(modal).getByLabelText('Other team'), 'team_observability');
    await user.click(within(modal).getByRole('button', { name: 'Add relationship' }));

    expect(screen.getByText(/relationship saved/i)).toBeTruthy();
    const stored = sessionStorage.getItem('steerco.workspace-session');
    const parsed = JSON.parse(stored ?? '{}') as {
      spec: {
        spec: {
          relationships: Array<{ fromTeamId: string; toTeamId: string; mode: string }>;
        };
      };
    };
    expect(
      parsed.spec.spec.relationships.some(
        (rel) =>
          rel.fromTeamId === 'team_storefront' &&
          rel.toTeamId === 'team_observability' &&
          rel.mode === 'x_as_a_service',
      ),
    ).toBe(true);
  });

  it('defaults collaboration start date to today when adding a relationship', async () => {
    const user = setupUser();
    const opened = openWorkspaceFromYaml(sampleYaml);
    expect(opened.ok).toBe(true);
    if (!opened.ok) return;

    seedSession(opened.value);

    render(
      <WorkspaceSessionProvider>
        <OrganisationPage />
      </WorkspaceSessionProvider>,
    );

    await selectTeamNode(user, 'team_storefront');
    await user.click(screen.getByTestId('organisation-edit-team-team_storefront'));
    const modal = screen.getByTestId('organisation-team-modal');

    await user.selectOptions(within(modal).getByLabelText('Other team'), 'team_observability');
    await user.selectOptions(within(modal).getByLabelText('Interaction mode'), 'collaboration');

    const today = new Date();
    const expectedStart = [
      today.getFullYear(),
      String(today.getMonth() + 1).padStart(2, '0'),
      String(today.getDate()).padStart(2, '0'),
    ].join('-');
    expect(within(modal).getByLabelText('Start date')).toHaveValue(expectedStart);

    await user.type(within(modal).getByLabelText('Expected until'), '2026-12-31');
    await user.click(within(modal).getByRole('button', { name: 'Add relationship' }));

    expect(screen.getByText(/relationship saved/i)).toBeTruthy();
    const stored = sessionStorage.getItem('steerco.workspace-session');
    const parsed = JSON.parse(stored ?? '{}') as {
      spec: {
        spec: {
          relationships: Array<{
            fromTeamId: string;
            toTeamId: string;
            mode: string;
            effectiveFrom?: string;
            expectedUntil?: string;
          }>;
        };
      };
    };
    expect(
      parsed.spec.spec.relationships.some(
        (rel) =>
          rel.fromTeamId === 'team_storefront' &&
          rel.toTeamId === 'team_observability' &&
          rel.mode === 'collaboration' &&
          rel.effectiveFrom === expectedStart &&
          rel.expectedUntil === '2026-12-31',
      ),
    ).toBe(true);
  });

  it('defaults facilitation start date to today when adding a relationship', async () => {
    const user = setupUser();
    const opened = openWorkspaceFromYaml(sampleYaml);
    expect(opened.ok).toBe(true);
    if (!opened.ok) return;

    seedSession(opened.value);

    render(
      <WorkspaceSessionProvider>
        <OrganisationPage />
      </WorkspaceSessionProvider>,
    );

    await selectTeamNode(user, 'team_storefront');
    await user.click(screen.getByTestId('organisation-edit-team-team_storefront'));
    const modal = screen.getByTestId('organisation-team-modal');

    await user.selectOptions(within(modal).getByLabelText('Other team'), 'team_observability');
    await user.selectOptions(within(modal).getByLabelText('Interaction mode'), 'facilitation');

    const today = new Date();
    const expectedStart = [
      today.getFullYear(),
      String(today.getMonth() + 1).padStart(2, '0'),
      String(today.getDate()).padStart(2, '0'),
    ].join('-');
    expect(within(modal).getByLabelText('Start date')).toHaveValue(expectedStart);

    await user.type(within(modal).getByLabelText('Expected until'), '2026-11-30');
    await user.click(within(modal).getByRole('button', { name: 'Add relationship' }));

    expect(screen.getByText(/relationship saved/i)).toBeTruthy();
    const stored = sessionStorage.getItem('steerco.workspace-session');
    const parsed = JSON.parse(stored ?? '{}') as {
      spec: {
        spec: {
          relationships: Array<{
            fromTeamId: string;
            toTeamId: string;
            mode: string;
            effectiveFrom?: string;
            expectedUntil?: string;
          }>;
        };
      };
    };
    expect(
      parsed.spec.spec.relationships.some(
        (rel) =>
          rel.fromTeamId === 'team_storefront' &&
          rel.toTeamId === 'team_observability' &&
          rel.mode === 'facilitation' &&
          rel.effectiveFrom === expectedStart &&
          rel.expectedUntil === '2026-11-30',
      ),
    ).toBe(true);
  });

  it('adds a person onto a team with quick add', async () => {
    const user = setupUser();
    const opened = openWorkspaceFromYaml(sampleYaml);
    expect(opened.ok).toBe(true);
    if (!opened.ok) return;

    seedSession(opened.value);

    render(
      <WorkspaceSessionProvider>
        <OrganisationPage />
      </WorkspaceSessionProvider>,
    );

    await selectTeamNode(user, 'team_storefront');
    const teamPanel = screen.getByTestId('organisation-team-team_storefront');
    await user.click(within(teamPanel).getByRole('button', { name: 'Add person' }));
    const quickAdd = await screen.findByTestId('organisation-quick-add');
    await user.type(within(quickAdd).getByLabelText('Name'), 'Nina Torres');
    await user.click(within(quickAdd).getByRole('button', { name: 'Add to team' }));

    expect(screen.getByText(/nina torres added to the team/i)).toBeTruthy();
    const stored = sessionStorage.getItem('steerco.workspace-session');
    const parsed = JSON.parse(stored ?? '{}') as {
      spec: {
        spec: {
          teams: Array<{ id: string; members?: Array<{ displayName: string; title: string }> }>;
        };
      };
    };
    const hasMember = parsed.spec.spec.teams.some((team) =>
      team.members?.some((member) => member.displayName === 'Nina Torres'),
    );
    expect(hasMember).toBe(true);
  });

  it('edits allocation for an existing person', async () => {
    const user = setupUser();
    const opened = openWorkspaceFromYaml(sampleYaml);
    expect(opened.ok).toBe(true);
    if (!opened.ok) return;

    seedSession(opened.value);

    render(
      <WorkspaceSessionProvider>
        <OrganisationPage />
      </WorkspaceSessionProvider>,
    );

    await selectTeamNode(user, 'team_storefront');
    const person = screen.getByTestId('organisation-person-mem_storefront_em');
    await user.click(within(person).getByRole('button', { pressed: false }));
    const editor = await screen.findByTestId('organisation-allocation-editor');
    const title = within(editor).getByLabelText('Title');
    await user.clear(title);
    await user.type(title, 'Interim Lead');
    await user.click(within(editor).getByRole('button', { name: 'Save allocation' }));

    expect(screen.getByText(/allocation updated/i)).toBeTruthy();
    expect(screen.getByDisplayValue('Interim Lead')).toBeTruthy();
  });

  it('records a planned capacity change, projects it at as-of, and clears it', async () => {
    const user = setupUser();
    const opened = openWorkspaceFromYaml(sampleYaml);
    expect(opened.ok).toBe(true);
    if (!opened.ok) return;

    seedSession(opened.value);

    render(
      <WorkspaceSessionProvider>
        <OrganisationPage />
      </WorkspaceSessionProvider>,
    );

    fireEvent.change(screen.getByLabelText(/as-of date/i), { target: { value: '2026-09-06' } });

    const planner = screen.getByTestId('organisation-planned-change');
    await user.selectOptions(within(planner).getByLabelText(/kind of change/i), 'capacity');
    await user.selectOptions(within(planner).getByLabelText(/^team$/i), 'team_storefront');
    await user.type(within(planner).getByLabelText(/person name/i), 'Horizon hire');
    await user.type(within(planner).getByLabelText(/^title$/i), 'Engineer');
    fireEvent.change(within(planner).getByLabelText(/starts on/i), {
      target: { value: '2027-01-15' },
    });
    await user.click(within(planner).getByRole('button', { name: /record planned change/i }));

    expect(screen.getByTestId('organisation-planned-cue')).toHaveTextContent(/Horizon hire/);
    await selectTeamNode(user, 'team_storefront');
    expect(screen.queryByText('Horizon hire')).toBeNull();

    fireEvent.change(screen.getByLabelText(/as-of date/i), { target: { value: '2027-01-15' } });
    expect(screen.getByText('Horizon hire')).toBeTruthy();
    expect(screen.queryByTestId('organisation-planned-cue')).toBeNull();

    fireEvent.change(screen.getByLabelText(/as-of date/i), { target: { value: '2026-09-04' } });
    await user.click(screen.getByRole('button', { name: /clear planned change/i }));
    fireEvent.change(screen.getByLabelText(/as-of date/i), { target: { value: '2027-01-15' } });
    expect(screen.queryByText('Horizon hire')).toBeNull();
  });

  it('shows platform load risk when as-of reaches a planned X-as-a-Service window', async () => {
    const user = setupUser();
    const opened = openWorkspaceFromYaml(sampleYaml);
    expect(opened.ok).toBe(true);
    if (!opened.ok) return;

    seedSession(opened.value);

    render(
      <WorkspaceSessionProvider>
        <OrganisationPage />
      </WorkspaceSessionProvider>,
    );

    fireEvent.change(screen.getByLabelText(/as-of date/i), { target: { value: '2026-09-06' } });

    const planner = screen.getByTestId('organisation-planned-change');
    await user.selectOptions(within(planner).getByLabelText(/kind of change/i), 'relationship');
    await user.selectOptions(within(planner).getByLabelText(/from team/i), 'team_pos');
    await user.selectOptions(within(planner).getByLabelText(/to team/i), 'team_fulfilil');
    await user.selectOptions(within(planner).getByLabelText(/interaction mode/i), 'x_as_a_service');
    fireEvent.change(within(planner).getByLabelText(/starts on/i), {
      target: { value: '2026-12-01' },
    });
    await user.click(within(planner).getByRole('button', { name: /record planned change/i }));

    expect(screen.getByTestId('organisation-planned-cue')).toHaveTextContent(/Point of sale/);
    expect(screen.queryByTestId('organisation-overload')).toBeNull();

    fireEvent.change(screen.getByLabelText(/as-of date/i), { target: { value: '2026-12-01' } });
    expect(screen.getByTestId('organisation-overload')).toHaveTextContent(/Fulfilment platform/);
    expect(screen.getByTestId('organisation-overload')).toHaveTextContent(/8 teams/);
    expect(screen.queryByTestId('organisation-planned-cue')).toBeNull();

    fireEvent.change(screen.getByLabelText(/as-of date/i), { target: { value: '2026-09-06' } });
    await user.click(screen.getByRole('button', { name: /clear planned change/i }));
    fireEvent.change(screen.getByLabelText(/as-of date/i), { target: { value: '2026-12-01' } });
    expect(screen.queryByTestId('organisation-overload')).toBeNull();
  });
});
