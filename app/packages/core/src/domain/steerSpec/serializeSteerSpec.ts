import { stringify as stringifyYaml } from 'yaml';
import type { SteerSpec } from './steerSpecSchema';

/** Serialize a validated SteerSpec to YAML with stable top-level key order. */
export function serializeSteerSpec(doc: SteerSpec): string {
  const ordered = {
    apiVersion: doc.apiVersion,
    kind: doc.kind,
    metadata: doc.metadata,
    spec: {
      vision: doc.spec.vision,
      outcomes: doc.spec.outcomes,
      bets: doc.spec.bets,
      teams: doc.spec.teams,
      streams: doc.spec.streams,
      domains: doc.spec.domains,
      groupings: doc.spec.groupings,
      relationships: doc.spec.relationships,
      decisionNotes: doc.spec.decisionNotes,
      evidence: doc.spec.evidence,
      estateReports: doc.spec.estateReports,
      qualityLoopCounts: doc.spec.qualityLoopCounts,
      topologyEvents: doc.spec.topologyEvents,
      initiatives: doc.spec.initiatives,
      products: doc.spec.products,
      ...(doc.spec.techRadarUrl ? { techRadarUrl: doc.spec.techRadarUrl } : {}),
    },
  };

  return stringifyYaml(ordered, { lineWidth: 0 });
}
