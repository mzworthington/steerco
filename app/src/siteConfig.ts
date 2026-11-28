/** Public site identity for SteerCo. */
export const SITE_SLUG = 'steerco';
export const SITE_NAME = 'SteerCo';
export const SITE_DESCRIPTION =
  'A local SteerCo workspace for the value tree, team design, product briefs, evidence, decisions and a board pack.';
export const SITE_TAGLINE = 'Goals, funded bets and team shape in one local board pack';
export const SITE_FEATURES = [
  {
    title: 'Value tree',
    body: 'Goals, measures and the bets you fund against them.',
  },
  {
    title: 'Team design',
    body: 'Who carries the work, and how those teams interact.',
  },
  {
    title: 'Product briefs',
    body: 'The customer problem, and which goal or bet it belongs to.',
  },
  {
    title: 'Evidence',
    body: 'What you measured, kept on the goal or the bet.',
  },
  {
    title: 'Decisions',
    body: 'Start, stop, continue or re-scope, and why.',
  },
  {
    title: 'Board pack',
    body: 'What you send when someone else needs to read it.',
  },
] as const;
/** Public site origin (no trailing slash). Used for canonical/SEO when enabled. */
export const SITE_ORIGIN = 'https://steerco.mzworthington.co.uk';
/** GitHub repository for this product. */
export const SITE_REPO_URL = 'https://github.com/mzworthington/steerco';
/** Author credit shown in the site footer. */
export const SITE_AUTHOR_NAME = 'Matthew Z Worthington';
export const SITE_AUTHOR_URL = 'https://mzworthington.co.uk';
