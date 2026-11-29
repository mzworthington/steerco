import type { SteerSpec } from '@steerco/core';

const TOP_RECOMMENDATION_COUNT = 3;

export const RECOMMENDATIONS_LINK_NAME = 'Open top recommendations in ArchLens';
export const WORST_SLA_LINK_NAME = 'Open worst SLA in ArchLens';
export const QUALITY_LOOPS_LINK_NAME = 'Open quality-loop tickets';

export type BetEvidenceRecommendation = {
  rank: number;
  title: string;
  systemName: string;
};

export type BetEvidenceStack = {
  betId: string;
  betTitle: string;
  sampleCue: string;
  recommendations: {
    items: BetEvidenceRecommendation[];
    href: string;
    linkName: typeof RECOMMENDATIONS_LINK_NAME;
  } | null;
  worstSla: {
    name: string;
    systemName: string;
    actual: string;
    target: string;
    sentence: string;
    href: string;
    linkName: typeof WORST_SLA_LINK_NAME;
  } | null;
  qualityLoops: {
    openCount: number;
    countLabel: string;
    href: string;
    linkName: typeof QUALITY_LOOPS_LINK_NAME;
  } | null;
};

type RankedRecommendation = BetEvidenceRecommendation & { sourceUrl: string };

type SlaCandidate = {
  attainmentPercent: number;
  name: string;
  systemName: string;
  actual: string;
  target: string;
  sourceUrl: string;
};

export function presentBetEvidence(spec: SteerSpec, betId: string): BetEvidenceStack | null {
  const bet = spec.spec.bets.find((item) => item.id === betId);
  if (!bet) return null;

  const funded = bet.fundedSystems ?? [];
  const fundedRefs = new Set(funded.map((system) => system.entityRef));
  if (fundedRefs.size === 0) return null;

  const systemName = (entityRef: string) =>
    funded.find((system) => system.entityRef === entityRef)?.name ?? entityRef;

  const ranked: RankedRecommendation[] = [];
  let worst: SlaCandidate | null = null;

  for (const report of spec.spec.estateReports ?? []) {
    for (const recommendation of report.recommendations) {
      if (!fundedRefs.has(recommendation.entityRef)) continue;
      ranked.push({
        rank: recommendation.rank,
        title: recommendation.title,
        systemName: systemName(recommendation.entityRef),
        sourceUrl: report.sourceUrl,
      });
    }
    for (const sla of report.slas) {
      if (!fundedRefs.has(sla.entityRef)) continue;
      const candidate: SlaCandidate = {
        attainmentPercent: sla.attainmentPercent,
        name: sla.name,
        systemName: systemName(sla.entityRef),
        actual: sla.actual,
        target: sla.target,
        sourceUrl: report.sourceUrl,
      };
      if (!worst || isWorseSla(candidate, worst)) worst = candidate;
    }
  }

  ranked.sort((left, right) => left.rank - right.rank || left.title.localeCompare(right.title));
  const top = ranked.slice(0, TOP_RECOMMENDATION_COUNT);
  const lead = top[0];

  let openLoops: SteerSpec['spec']['qualityLoopCounts'][number] | null = null;
  for (const count of spec.spec.qualityLoopCounts ?? []) {
    if (!count.entityRefs.some((entityRef) => fundedRefs.has(entityRef))) continue;
    if (!openLoops || count.openCount > openLoops.openCount) openLoops = count;
  }

  const recommendations: BetEvidenceStack['recommendations'] = lead
    ? {
        items: top.map(({ rank, title, systemName: name }) => ({
          rank,
          title,
          systemName: name,
        })),
        href: lead.sourceUrl,
        linkName: RECOMMENDATIONS_LINK_NAME,
      }
    : null;
  const worstSla: BetEvidenceStack['worstSla'] = worst
    ? {
        name: worst.name,
        systemName: worst.systemName,
        actual: worst.actual,
        target: worst.target,
        sentence: `${worst.name} on ${worst.systemName} is ${worst.actual} against a ${worst.target} target.`,
        href: worst.sourceUrl,
        linkName: WORST_SLA_LINK_NAME,
      }
    : null;
  const qualityLoops: BetEvidenceStack['qualityLoops'] = openLoops
    ? {
        openCount: openLoops.openCount,
        countLabel: `${openLoops.openCount} open`,
        href: openLoops.listUrl,
        linkName: QUALITY_LOOPS_LINK_NAME,
      }
    : null;

  if (!recommendations && !worstSla && !qualityLoops) return null;

  return {
    betId: bet.id,
    betTitle: bet.title,
    sampleCue: 'Sample fixture. Read-only, and each card opens its source outside SteerCo.',
    recommendations,
    worstSla,
    qualityLoops,
  };
}

export function presentFundedBetEvidence(spec: SteerSpec): BetEvidenceStack[] {
  return spec.spec.bets.flatMap((bet) => {
    const stack = presentBetEvidence(spec, bet.id);
    return stack ? [stack] : [];
  });
}

function isWorseSla(candidate: SlaCandidate, current: SlaCandidate): boolean {
  if (candidate.attainmentPercent !== current.attainmentPercent) {
    return candidate.attainmentPercent < current.attainmentPercent;
  }
  return candidate.name.localeCompare(current.name) < 0;
}
