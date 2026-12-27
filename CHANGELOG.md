# Changelog

## 2026-12-21

### 🧰 Maintenance & Dependencies

- *(loops)* Let security updates cover transitive deps (#127)
- *(deps-dev)* Bump the npm-dev-minor-patch group (#128)
- *(deps)* Bump posthog-js in /app in the npm-prod-minor-patch group (#129)
- Move Dependabot eligibility into a tested script

## 2026-12-20

### 🚀 Features

- *(loops)* Track quality-loop DSL and ignore session state

### 🧰 Maintenance & Dependencies

- *(deps)* Bump the npm-minor-patch group
- *(deps)* Bump the npm-minor-patch group in /app with 13 updates (#124)
- Auto-merge Dependabot development dependency PRs
- *(deps)* Bump mermaid from 12.4.1 to 13.0.0 in /app (#125)
- *(deps)* Bump posthog-js (#126)
- Ignore backup files
- Wk mcp update

## 2026-12-15

### 🐛 Bug Fixes

- *(agents)* Keep the handshake to project notes

### 🧰 Maintenance & Dependencies

- *(hooks)* Check conventional subject before the slow pre-commit gate

## 2026-12-13

### 🧰 Maintenance & Dependencies

- *(deps)* Bump the npm-minor-patch group
- *(deps)* Bump the npm-minor-patch group in /app with 9 updates

## 2026-12-07

### 🐛 Bug Fixes

- *(deps)* Override chrome-launcher >= 1.2.2 and glob >= 14.0.6

## 2026-12-06

### 🧰 Maintenance & Dependencies

- *(deps)* Bump the npm-minor-patch group
- *(deps)* Bump the npm-minor-patch group in /app with 12 updates

## 2026-12-03

### 🧰 Maintenance & Dependencies

- Fix deps

## 2026-11-30

### 🚀 Features

- Add voice

### 🧰 Maintenance & Dependencies

- Code styling

### 🧪 Testing

- *(docs)* Drop the tab-stop check on the missing page heading

## 2026-11-29

### 🚀 Features

- *(docs)* Add new ADRs and enhance DocsPage functionality
- *(bets)* Cite ranked advice and open loop tickets (MZW-204)

### 🐛 Bug Fixes

- Avoid super-linear peer suffix regex in lockfile versions
- Drop duplicated lockfile and import-scan test blocks

### 🧰 Maintenance & Dependencies

- *(deps)* Bump the npm-minor-patch group
- *(deps)* Bump the npm-minor-patch group in /app with 11 updates
- *(deps-dev)* Bump @testing-library/jest-dom in /app

## 2026-11-28

### ⚙️ Refactoring & Performance

- Call setup-cloudflare-hosting on PATH
- Deploy Pages from hosting.yaml
- *(init)* Share one product customizer (MZW-197)

### 🧰 Maintenance & Dependencies

- *(deps)* Update get-uri and basic-ftp versions in pnpm lockfiles
- Share template-family verify workflow (MZW-200)

### 📚 Documentation

- Point hosting bootstrap comments at the shared command
- Homepage copy

## 2026-11-27

### 🐛 Bug Fixes

- Commit Cloudflare account and zone ids (MZW-195)
- Read the Cloudflare account id from hosting.yaml (MZW-195)

## 2026-11-24

### 🧰 Maintenance & Dependencies

- *(deps)* Bump @xyflow/react from 12.12.1 to 13.0.2 in /app

## 2026-11-22

### 🧰 Maintenance & Dependencies

- *(deps)* Bump the npm-minor-patch group in /app with 12 updates
- *(deps)* Bump the npm-minor-patch group

## 2026-11-15

### 🧰 Maintenance & Dependencies

- *(deps)* Bump the npm-minor-patch group in /app with 14 updates
- *(deps)* Bump the npm-minor-patch group
- *(deps-dev)* Bump jsdom from 30.1.3 to 31.0.0 in /app

## 2026-11-08

### 🧰 Maintenance & Dependencies

- *(deps)* Bump @pulumi/pulumi
- *(deps)* Bump the npm-minor-patch group in /app with 13 updates
- *(codeql)* Add timeout-minutes to CodeQL analyze job (#106)

## 2026-11-06

### 🐛 Bug Fixes

- *(deps)* Pin minimatch 11.0.5 and replace vulnerable deepmerge
- *(analytics)* Do not remount the app when PostHog loads

### ⚙️ Refactoring & Performance

- *(home)* Keep the first screen off the heavy route graph (MZW-120)

## 2026-11-05

### 🐛 Bug Fixes

- *(deps)* Pin glob 14.0.3 and qs 6.17.1 past open advisories

## 2026-11-01

### 🧰 Maintenance & Dependencies

- *(deps)* Bump the npm-minor-patch group in /app with 5 updates
- *(deps)* Bump the npm-minor-patch group

## 2026-10-25

### 🧰 Maintenance & Dependencies

- *(deps)* Bump the npm-minor-patch group in /app with 10 updates
- *(deps)* Bump the npm-minor-patch group

## 2026-10-24

### 🐛 Bug Fixes

- *(deps)* Bump postcss-selector-parser past selector parsing DoS
- *(deps)* Pin transitive packages past the October Dependabot advisories

## 2026-10-18

### 🐛 Bug Fixes

- *(deps)* Bump sharp to 0.35.5
- *(deps)* Pin source-map-js past the indexed map DoS

### 🧰 Maintenance & Dependencies

- *(deps)* Bump the npm-minor-patch group across 1 directory with 2 updates
- *(deps)* Bump the npm-minor-patch group across 1 directory with 19 updates

## 2026-10-17

### 🐛 Bug Fixes

- *(deps)* Land open dependency updates and patched advisories
- Run the format gate on .github yaml

### 🧰 Maintenance & Dependencies

- Keep Dependabot lockfile updates with the manifest
- *(deps-dev)* Bump vite-plugin-pwa from 1.3.0 to 2.0.0 in /app

### 🎨 Styling

- Format Dependabot config for the pre-commit check

## 2026-10-01

### 🐛 Bug Fixes

- *(deps)* Apply Dependabot bumps and patch open advisories
- *(deps)* Raise transitive pins past the remaining advisories

## 2026-09-22

### 🧰 Maintenance & Dependencies

- Drop SonarCloud scan so automatic analysis can run

## 2026-09-21

### 🧰 Maintenance & Dependencies

- Publish existing Vitest coverage to SonarCloud
- Use SONARQUBE_API_TOKEN and SONARQUBE_ORG for SonarCloud
- Keep test files out of coverage reports
- Omit test folders, scripts, and Vite from coverage

## 2026-09-20

### 🧰 Maintenance & Dependencies

- *(deps)* Batch dependabot updates (#63)

## 2026-09-19

### 🐛 Bug Fixes

- *(test)* Share lockfile helpers so Sonar new-code duplication drops (#50)

## 2026-09-17

### 📚 Documentation

- Render readme status badges via shields.io

## 2026-09-15

### 🐛 Bug Fixes

- Clear SteerCo SonarCloud quality findings

## 2026-09-12

### 🐛 Bug Fixes

- *(deps)* Clear Dependabot alerts for js-yaml and extract-zip (#49)

### 🧰 Maintenance & Dependencies

- Improve dependendabot & codeQL

## 2026-09-11

### 🐛 Bug Fixes

- *(deps)* Bump wrangler so sharp reaches the libheif patch

### 🧰 Maintenance & Dependencies

- *(deps-dev)* Bump @types/node in /infra/cloudflare (#37)
- *(deps-dev)* Bump @testing-library/user-event in /app (#38)
- *(deps)* Bump posthog-js from 1.425.1 to 1.426.2 in /app (#39)
- *(deps-dev)* Bump knip from 6.32.2 to 6.34.0 in /app (#40)
- *(deps-dev)* Bump wrangler from 4.125.0 to 4.129.0 in /app (#41)
- *(deps)* Bump @xyflow/react from 12.10.0 to 12.11.6 in /app (#42)
- *(deps-dev)* Bump oxlint from 1.79.0 to 1.81.0 in /app (#44)
- *(deps-dev)* Bump vitest from 4.1.10 to 5.0.0 in /app (#45)
- *(deps-dev)* Bump lint-staged from 17.3.0 to 17.5.0 in /app (#43)
- *(deps-dev)* Bump @testing-library/react in /app (#47)
- *(deps-dev)* Bump vite from 8.2.1 to 8.2.2 in /app (#46)
- Update wk hooks
- Steerlens updates
- *(deps)* Bump app and Pulumi packages to latest current majors

### 🧪 Testing

- *(organisation)* Catalog planned XaaS load risk (MZW-55) (#36)

## 2026-09-07

### 🐛 Bug Fixes

- Update import paths to remove file extensions in analysis package

## 2026-09-06

### 🚀 Features

- *(organisation)* Add tests for platform load risk in planned X-as-a-Service scenarios

### 🧰 Maintenance & Dependencies

- *(deps)* Bump @pulumi/cloudflare in /infra/cloudflare (#34)
- *(deps-dev)* Bump @types/node in /infra/cloudflare (#33)
- *(deps-dev)* Bump wrangler from 4.120.0 to 4.125.0 in /app (#32)
- *(deps-dev)* Bump oxlint from 1.77.0 to 1.79.0 in /app (#31)
- *(deps-dev)* Bump @testing-library/user-event in /app (#29)
- *(deps-dev)* Bump knip from 6.32.0 to 6.32.2 in /app (#25)
- *(deps-dev)* Bump @testing-library/jest-dom in /app (#24)
- *(deps-dev)* Bump @axe-core/playwright from 4.11.1 to 4.13.0 in /app (#22)
- *(deps)* Bump @pulumi/pulumi in /infra/cloudflare (#28)
- *(deps)* Bump zod from 4.3.6 to 4.5.4 in /app (#19)
- *(deps-dev)* Bump @types/node from 26.1.2 to 26.4.1 in /app (#21)
- *(deps)* Bump mermaid from 11.16.1 to 11.17.2 in /app (#30)

## 2026-09-05

### 🚀 Features

- Enhance accessibility and UI components across the application

### 📚 Documentation

- Update README, press release, and product guid

## 2026-09-04

### 🚀 Features

- Enhance organisation timeline with capacity markers and update related tests
- *(organisation)* Record planned team-shape changes (MZW-55)

### 🐛 Bug Fixes

- Pipeline fixes

### 🧰 Maintenance & Dependencies

- Retry pnpm setup after npm registry 504s (MZW-55)

## 2026-09-03

### 🚀 Features

- Integrate PostHog for analytics tracking

### 🐛 Bug Fixes

- Skip core-js postinstall and format PostHog secrets docs

### 🧰 Maintenance & Dependencies

- Update documentation for Waykit integration and clarify setup instructions
- Dependabot fixes
- Depndabot fixes
- Update .gitignore and AGENTS.md for MCP configuration and setup instructions
- Add pulumi to toolchain installation in mise.toml
- Update core-js setting in pnpm-workspace.yaml to false

## 2026-09-02

### 🧰 Maintenance & Dependencies

- Update references from agent-lifecycle-kit to Waykit in documentation and setup script

## 2026-09-01

### 🚀 Features

- *(cloudflare)* Inject web analytics beacon and update documentation

### ⚙️ Refactoring & Performance

- *(cloudflare)* Remove web analytics beacon injection and update documentation for autoInstall

## 2026-08-20

### 🚀 Features

- Remove preview feature flag and tidy up docs

## 2026-08-12

### 🚀 Features

- Lvt lanaguage
- Coplanar domain/stream/team lenses and team-size load signals (#12)
- Add consistent LVT child creation on Goals (#14)
- Use modal when adding goals, bets, and initiatives
- Add installable PWA with vite-plugin-pwa (#16)

### 🧪 Testing

- Cover Goals modal add goal/bet/initiative in critical journey (#15)

## 2026-08-11

### 🚀 Features

- Persist preview mode in localStorage until preview=no
- Team topologies learnings and a first class principle
- Add initiatives and products to steerSpec with validation and presentation updates
- Improved graphs
- Rename to SteerCo
- Improved front page logo
- Enhance BrandReveal component and update HomePage layout
- Remove many views that did not pass user testing

### 🐛 Bug Fixes

- *(test)* Speed up OrganisationPage tests to stop CI timeouts
- *(ui)* Improve mobile navigation for workspace and docs (#10)
- *(ui)* Hide graph full-view control on mobile (#11)

### 🧰 Maintenance & Dependencies

- Update brand assets with new logo designs, SVG adjustments, and favicon enhancements
- Roadmap enhancements
- Copy changes

### 📚 Documentation

- Elevate EDGE teachings beyond the Lean Value Tree

## 2026-08-10

### 🚀 Features

- Deploy placeholder app to cloudflare
- Enhance documentation structure with ADR support and improve Markdown rendering
- Integrate new workspace features and enhance documentation with Mermaid support
- Update team roles and interaction modes in SteerSpec schema, enhance YAML fixture with team members and their roles
- Replace DecisionNotesStubPage with DecisionNotesPage and add export functionality; enhance styling and update SteeringOverviewPage to display decision notes summary
- Update dependencies and enhance workspace features with new Evidence and Diff pages; improve styling and session management
- Enhance SteerSpec schema with new metrics and funding attributes; update documentation and tests for improved clarity and functionality
- Add support for new team topology shapes and interaction modes; enhance styling and update tests for improved functionality

### 🧰 Maintenance & Dependencies

- Fix knip findings and add to precommit
- Update design system and branding to SteerLens executive theme with new color tokens and assets
- Update brand assets with new logo designs and favicon adjustments
