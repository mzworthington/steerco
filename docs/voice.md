---
name: steerco-docs
description: >-
  Rewrites SteerCo documentation and product copy using Diátaxis and the
  SteerCo tone: executive-safe, plain language, investment-contract first.
  Use when editing SteerCo docs under docs/, README lead, press, UI microcopy
  or launch essays.
disable-model-invocation: false
---

# SteerCo documentation and voice

Load Waykit `profile-docs`, `profile-prose-lint` and `agent-copy`
(`~/.agents/skills/…`). This skill is the SteerCo calibration.

SteerCo speaks like a product and engineering leader preparing a steering
committee: plain language, evidence beside the bet, no YAML in the default UI.

## Tone

| Dimension                 | Target                                                               |
| ------------------------- | -------------------------------------------------------------------- |
| Pragmatism vs academicism | 85% pragmatic. Screens and board-pack outcomes over framework essays |
| Confidence vs humility    | Direct. State the investment decision. Do not apologise for a step   |
| Formality vs casualness   | Executive-safe professional. No builder slang in default views       |
| Distance vs partnership   | Peer leader explaining a lightweight investment contract             |

| Surface      | Write                                                                                                              |
| ------------ | ------------------------------------------------------------------------------------------------------------------ |
| Feature      | The concrete capability. "SteerCo holds goals, funded bets, topology intent and decision notes in one board pack." |
| Prerequisite | The requirement. "Open a local workspace - no account required."                                                   |
| Error        | Failure, location, remediation. No "Oops" or "Sorry"                                                               |
| Procedure    | Actor, action, condition, result. No "we will" and no "quickly"                                                    |
| Empty state  | The missing condition and the next action. No exclamation marks                                                    |

## Public lead

The homepage / README lead covers these jobs, in this order:

1. SteerCo holds the **investment contract**: goals, funded bets, topology intent and decision notes.
2. Local-first board pack you can export for leadership.
3. Not another system of record - it does not replace Jira, Backstage or directories.

Do not open with EDGE, Domain-Driven Design or Team Topologies. Those teachings belong in [operating-model alignment](../../../docs/operating-model-alignment.md) and later product-guide sections. Sister product ArchLens: one relationship sentence on family or architecture pages only - builder tool vs steering surface.

## Where pages live

SteerCo keeps product docs as Markdown under `docs/` rendered in-app (not a strict four-folder Diátaxis tree yet). Prefer:

| Need                     | Path                                        |
| ------------------------ | ------------------------------------------- |
| Overview / who it is for | `docs/overview.md`, `docs/product-guide.md` |
| Spec / PRDs              | `docs/product-spec.md`, `docs/prds/`        |
| ADRs                     | `docs/ADRs/`                                |
| Press                    | `docs/press-release.md`                     |

When splitting Diátaxis later, move pages only with redirects and route tests.

## Glossary

| Term                  | Meaning                                                                   |
| --------------------- | ------------------------------------------------------------------------- |
| Investment contract   | Living link between goals, measures, funded bets, team shape and evidence |
| SteerSpec             | Diffable YAML behind the workspace                                        |
| Board pack            | Export for leadership: invest, organise, start/stop/continue              |
| How work is organised | Topology intent for fast flow - not an HR org chart                       |
