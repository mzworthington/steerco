import type { BetEvidenceStack as BetEvidenceStackModel } from '../../application/presentBetEvidence';

type HeadingLevel = 'h2' | 'h3';

type BetEvidenceStackProps = {
  stack: BetEvidenceStackModel;
  headingLevel: HeadingLevel;
  idPrefix: string;
};

export function BetEvidenceStack({ stack, headingLevel, idPrefix }: BetEvidenceStackProps) {
  const Title = headingLevel === 'h2' ? 'h2' : 'h3';
  const CardTitle = headingLevel === 'h2' ? 'h3' : 'h4';
  const headingId = `${idPrefix}-heading`;

  return (
    <section
      className="bet-evidence-stack"
      data-testid="bet-evidence-stack"
      aria-labelledby={headingId}
    >
      <Title id={headingId} className="bet-detail-card-title">
        Evidence
      </Title>
      <p className="bet-detail-teams-lead">{stack.sampleCue}</p>
      <ul className="bet-evidence-list">
        {stack.recommendations ? (
          <li data-testid="bet-evidence-recommendations">
            <CardTitle className="bet-evidence-card-title">Top recommendations</CardTitle>
            <ol className="bet-evidence-ranked">
              {stack.recommendations.items.map((item) => (
                <li key={`${item.rank}-${item.title}`}>
                  <span className="bet-evidence-rank">{item.rank}</span>
                  <span>{item.title}</span>
                  <span className="bet-evidence-system">{item.systemName}</span>
                </li>
              ))}
            </ol>
            <OutboundLink href={stack.recommendations.href} name={stack.recommendations.linkName} />
          </li>
        ) : null}
        {stack.worstSla ? (
          <li data-testid="bet-evidence-sla">
            <CardTitle className="bet-evidence-card-title">Worst SLA</CardTitle>
            <p className="bet-evidence-sentence">{stack.worstSla.sentence}</p>
            <OutboundLink href={stack.worstSla.href} name={stack.worstSla.linkName} />
          </li>
        ) : null}
        {stack.qualityLoops ? (
          <li data-testid="bet-evidence-loops">
            <CardTitle className="bet-evidence-card-title">Open quality-loop tickets</CardTitle>
            <p className="bet-evidence-count">{stack.qualityLoops.countLabel}</p>
            <OutboundLink href={stack.qualityLoops.href} name={stack.qualityLoops.linkName} />
          </li>
        ) : null}
      </ul>
    </section>
  );
}

function OutboundLink({ href, name }: { href: string; name: string }) {
  return (
    <a className="bet-evidence-link" href={href} target="_blank" rel="noreferrer">
      {name}
    </a>
  );
}
