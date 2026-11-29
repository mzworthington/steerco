import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { openWorkspaceFromYaml } from './openWorkspace';
import { presentBetEvidence, presentFundedBetEvidence } from './presentBetEvidence';

const fixtureDir = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '../../packages/core/fixtures',
);
const sampleYaml = readFileSync(path.join(fixtureDir, 'steertree.sample.yaml'), 'utf8');

const minimalYaml = `
apiVersion: steerco.dev/v1alpha1
kind: SteerTree
metadata:
  name: evidence-fixture
spec:
  vision: Cite the measurements
  outcomes:
    - id: out_1
      title: Outcome
      status: on_track
  bets:
    - id: bet_funded
      outcomeId: out_1
      title: Funded spine
      successSignal: Ships
      killCriteria: Stalls
      status: on_track
      fundedSystems:
        - entityRef: component:northwind/fulfilment-api
          name: Fulfilment API
        - entityRef: component:northwind/inventory-service
          name: Inventory service
    - id: bet_partial
      outcomeId: out_1
      title: Inventory only
      successSignal: Ships
      killCriteria: Stalls
      status: on_track
      fundedSystems:
        - entityRef: component:northwind/inventory-service
          name: Inventory service
    - id: bet_plain
      outcomeId: out_1
      title: No systems
      successSignal: Ships
      killCriteria: Stalls
      status: proposed
  teams: []
  estateReports:
    - id: estate_fulfilment
      sourceUrl: https://archlens.example/estates/northwind-fulfilment
      recommendations:
        - rank: 2
          title: Give inventory its own deploy
          entityRef: component:northwind/inventory-service
        - rank: 1
          title: Unrelated advice that this bet does not fund
          entityRef: component:northwind/payments
        - rank: 1
          title: Split order promise from inventory
          entityRef: component:northwind/fulfilment-api
        - rank: 4
          title: A lower ranked note that stays off the card
          entityRef: component:northwind/fulfilment-api
        - rank: 3
          title: Stop sharing a database between promise and stock reads
          entityRef: component:northwind/fulfilment-api
      slas:
        - entityRef: component:northwind/fulfilment-api
          name: Order promise availability
          actual: 97.1%
          target: 99.5%
          attainmentPercent: 97.6
        - entityRef: component:northwind/inventory-service
          name: Stock read latency
          actual: 180ms
          target: 100ms
          attainmentPercent: 55.6
        - entityRef: component:northwind/payments
          name: Checkout availability
          actual: 90%
          target: 99.9%
          attainmentPercent: 40
    - id: estate_other
      sourceUrl: https://archlens.example/estates/other
      recommendations:
        - rank: 1
          title: Advice from a second report
          entityRef: component:northwind/fulfilment-api
      slas: []
  qualityLoopCounts:
    - id: loops_small
      entityRefs: [component:northwind/fulfilment-api]
      openCount: 1
      listUrl: https://linear.example/quality-loops/small
    - id: loops_fulfilment
      entityRefs: [component:northwind/inventory-service]
      openCount: 4
      listUrl: https://linear.example/quality-loops/northwind-fulfilment
    - id: loops_unrelated
      entityRefs: [component:northwind/payments]
      openCount: 9
      listUrl: https://linear.example/quality-loops/payments
`;

describe('presentBetEvidence', () => {
  it('keeps stored rank, drops systems the bet does not fund, and cites the worst SLA plus the larger open-ticket count', () => {
    const opened = openWorkspaceFromYaml(minimalYaml);
    expect(opened.ok).toBe(true);
    if (!opened.ok) return;

    const stack = presentBetEvidence(opened.value, 'bet_funded');
    expect(stack).not.toBeNull();
    if (!stack?.recommendations || !stack.worstSla || !stack.qualityLoops) return;

    expect(stack.recommendations.items.map((item) => item.rank)).toEqual([1, 1, 2]);
    expect(stack.recommendations.items.map((item) => item.title)).toEqual([
      'Advice from a second report',
      'Split order promise from inventory',
      'Give inventory its own deploy',
    ]);
    expect(stack.recommendations.items[0]?.systemName).toBe('Fulfilment API');
    expect(stack.recommendations.href).toBe('https://archlens.example/estates/other');
    expect(stack.recommendations.linkName).toBe('Open top recommendations in ArchLens');
    expect(
      stack.recommendations.items.some((item) =>
        /unrelated|payments|lower ranked/i.test(item.title),
      ),
    ).toBe(false);

    expect(stack.worstSla.name).toBe('Stock read latency');
    expect(stack.worstSla.systemName).toBe('Inventory service');
    expect(stack.worstSla.sentence).toBe(
      'Stock read latency on Inventory service is 180ms against a 100ms target.',
    );
    expect(stack.worstSla.href).toBe('https://archlens.example/estates/northwind-fulfilment');
    expect(stack.worstSla.linkName).toBe('Open worst SLA in ArchLens');

    expect(stack.qualityLoops.openCount).toBe(4);
    expect(stack.qualityLoops.countLabel).toBe('4 open');
    expect(stack.qualityLoops.href).toBe(
      'https://linear.example/quality-loops/northwind-fulfilment',
    );
    expect(stack.qualityLoops.linkName).toBe('Open quality-loop tickets');
  });

  it('limits a partial funding overlap to that system', () => {
    const opened = openWorkspaceFromYaml(minimalYaml);
    expect(opened.ok).toBe(true);
    if (!opened.ok) return;

    const stack = presentBetEvidence(opened.value, 'bet_partial');
    expect(stack?.recommendations?.items.map((item) => item.title)).toEqual([
      'Give inventory its own deploy',
    ]);
    expect(stack?.worstSla?.name).toBe('Stock read latency');
    expect(stack?.qualityLoops?.openCount).toBe(4);
  });

  it('returns no stack for a bet with no fixture report and no fixture ticket count', () => {
    const opened = openWorkspaceFromYaml(minimalYaml);
    expect(opened.ok).toBe(true);
    if (!opened.ok) return;

    expect(presentBetEvidence(opened.value, 'bet_plain')).toBeNull();
    expect(presentBetEvidence(opened.value, 'missing')).toBeNull();
    expect(opened.value.spec.decisionNotes).toEqual([]);
  });

  it('cites the sample estate report and open-ticket count on the bet that funds those systems', () => {
    const opened = openWorkspaceFromYaml(sampleYaml);
    expect(opened.ok).toBe(true);
    if (!opened.ok) return;

    const stack = presentBetEvidence(opened.value, 'bet_fulfilil');
    expect(stack?.betTitle).toBe('Shared fulfilment spine');
    expect(stack?.recommendations?.items.map((item) => item.rank)).toEqual([1, 2, 3]);
    expect(stack?.recommendations?.href).toBe(
      'https://archlens.example/estates/northwind-fulfilment',
    );
    expect(stack?.worstSla?.name).toBe('Stock read latency');
    expect(stack?.qualityLoops?.openCount).toBe(4);
    expect(stack?.qualityLoops?.href).toBe(
      'https://linear.example/quality-loops/northwind-fulfilment',
    );

    expect(presentBetEvidence(opened.value, 'bet_loyalty')).toBeNull();
    expect(opened.value.spec.decisionNotes.some((note) => note.betId === 'bet_loyalty')).toBe(true);

    expect(presentFundedBetEvidence(opened.value).map((item) => item.betId)).toEqual([
      'bet_fulfilil',
    ]);
  });
});
