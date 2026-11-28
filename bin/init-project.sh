#!/usr/bin/env bash
# Customize a clone of this template: slug, display name, description, tagline, origin.
#
# Usage:
#   bin/init-project.sh                          # interactive prompts
#   bin/init-project.sh --name "Acme App" --slug acme-app
#   bin/init-project.sh --name "Acme App" --slug acme-app \
#     --description "Acme on Cloudflare Pages" \
#     --tagline "Ship Acme faster." \
#     --origin https://acme.example.com
#
# Greenfield (create repo + brand): scripts/create.sh (curl | bash).
#
# Options:
#   --name          Display / brand name (prompted if omitted)
#   --slug          kebab-case package + Pages project id (default: derived from --name)
#   --description   Meta description / short summary
#   --tagline       Home hero supporting sentence
#   --origin        Public https origin, no trailing slash (canonical + OG/Twitter URLs)
#   --force         Allow re-running after an earlier customization
#   -h, --help      Show this help
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

TEMPLATE_SLUG="react-cloudflare-template"
TEMPLATE_NAME="React Cloudflare Template"
TEMPLATE_DESCRIPTION="React on Cloudflare Pages with hosting, docs, and CI wired, so day one is product work, not plumbing."
TEMPLATE_TAGLINE="Hosting, docs, and CI already wired, so day one is product work, not plumbing."
TEMPLATE_ORIGIN="https://example.com"

NAME=""
SLUG=""
DESCRIPTION=""
TAGLINE=""
ORIGIN=""
FORCE=0

usage() {
  cat <<'EOF'
Customize a clone of this template: slug, display name, description, tagline, origin.

Usage:
  bin/init-project.sh                          # interactive prompts
  bin/init-project.sh --name "Acme App" --slug acme-app
  bin/init-project.sh --name "Acme App" --slug acme-app \
    --description "Acme on Cloudflare Pages" \
    --tagline "Ship Acme faster." \
    --origin https://acme.example.com

Greenfield (create GitHub repo from template + brand):
  curl -fsSL https://raw.githubusercontent.com/mzworthington/react-cloudflare-template/main/scripts/create.sh | bash && cd "$(cat "${TMPDIR:-/tmp}/react-cloudflare-template-last-dir")"

Options:
  --name          Display / brand name (prompted if omitted on a TTY)
  --slug          kebab-case package + Pages project id (default: derived from --name)
  --description   Meta description / short summary
  --tagline       Home hero supporting sentence
  --origin        Public https origin, no trailing slash (canonical + OG/Twitter URLs)
  --force         Allow re-running after an earlier customization
  -h, --help      Show this help
EOF
}

while [[ $# -gt 0 ]]; do
  case "$1" in
    --name) NAME="${2:-}"; shift 2 ;;
    --slug) SLUG="${2:-}"; shift 2 ;;
    --description) DESCRIPTION="${2:-}"; shift 2 ;;
    --tagline) TAGLINE="${2:-}"; shift 2 ;;
    --origin) ORIGIN="${2:-}"; shift 2 ;;
    --force) FORCE=1; shift ;;
    -h|--help) usage; exit 0 ;;
    *)
      echo "Unknown option: $1" >&2
      usage >&2
      exit 1
      ;;
  esac
done

slugify() {
  # Lowercase, non-alnum → hyphen, trim hyphens (Cloudflare Pages–safe).
  echo "$1" | tr '[:upper:]' '[:lower:]' | sed -E 's/[^a-z0-9]+/-/g; s/^-+//; s/-+$//; s/-+/-/g'
}

prompt_value() {
  local var_name="$1" label="$2" default="${3:-}" reply=""
  local current="${!var_name}"
  [[ -n "$current" ]] && return 0
  if [[ ! -e /dev/tty ]]; then
    echo "✗ ${label} is required (pass --$(echo "$var_name" | tr '[:upper:]' '[:lower:]') or run on a TTY)" >&2
    usage >&2
    exit 1
  fi
  if [[ -n "$default" ]]; then
    read -r -p "${label} [${default}]: " reply </dev/tty
    reply="${reply:-$default}"
  else
    while [[ -z "$reply" ]]; do
      read -r -p "${label}: " reply </dev/tty
      [[ -n "$reply" ]] || echo "  (required)" >&2
    done
  fi
  printf -v "$var_name" '%s' "$reply"
}

if [[ -z "$NAME" ]]; then
  echo "→ Customize this project"
  echo
fi
prompt_value NAME "App name"
if [[ -z "$SLUG" ]]; then
  if [[ -e /dev/tty && -z "${CI:-}" ]]; then
    prompt_value SLUG "Repo slug (kebab-case)" "$(slugify "$NAME")"
  else
    SLUG="$(slugify "$NAME")"
  fi
fi

if ! [[ "$SLUG" =~ ^[a-z0-9]([a-z0-9-]*[a-z0-9])?$ ]]; then
  echo "✗ --slug must be kebab-case (a-z, 0-9, hyphens): got '$SLUG'" >&2
  exit 1
fi

CURRENT_SLUG="$(python3 - <<'PY'
import json, pathlib
print(json.loads(pathlib.Path("app/package.json").read_text())["name"])
PY
)"

if [[ "$CURRENT_SLUG" != "$TEMPLATE_SLUG" && "$FORCE" != "1" ]]; then
  echo "✗ Project already customized (package name is '$CURRENT_SLUG')." >&2
  echo "  Re-run with --force to replace from the current values, or edit app/src/siteConfig.ts." >&2
  exit 1
fi

FROM_SLUG="$CURRENT_SLUG"
if [[ "$FORCE" == "1" && "$CURRENT_SLUG" != "$TEMPLATE_SLUG" ]]; then
  FROM_NAME="$(python3 - <<'PY'
import re, pathlib
text = pathlib.Path("app/src/siteConfig.ts").read_text()
m = re.search(r"export const SITE_NAME = '([^']*)'", text)
print(m.group(1) if m else "")
PY
)"
  FROM_DESCRIPTION="$(python3 - <<'PY'
import re, pathlib
text = pathlib.Path("app/src/siteConfig.ts").read_text()
m = re.search(r"export const SITE_DESCRIPTION =\n  '([^']*)'", text)
print(m.group(1) if m else "")
PY
)"
  FROM_TAGLINE="$(python3 - <<'PY'
import re, pathlib
text = pathlib.Path("app/src/siteConfig.ts").read_text()
m = re.search(r"export const SITE_TAGLINE =\n  '([^']*)'", text)
print(m.group(1) if m else "")
PY
)"
  FROM_ORIGIN="$(python3 - <<'PY'
import re, pathlib
text = pathlib.Path("app/src/siteConfig.ts").read_text()
m = re.search(r"export const SITE_ORIGIN = '([^']*)'", text)
print(m.group(1) if m else "")
PY
)"
else
  FROM_NAME="$TEMPLATE_NAME"
  FROM_DESCRIPTION="$TEMPLATE_DESCRIPTION"
  FROM_TAGLINE="$TEMPLATE_TAGLINE"
  FROM_ORIGIN="$TEMPLATE_ORIGIN"
fi

DESCRIPTION="${DESCRIPTION:-$FROM_DESCRIPTION}"
TAGLINE="${TAGLINE:-$FROM_TAGLINE}"
ORIGIN="${ORIGIN:-$FROM_ORIGIN}"
ORIGIN="${ORIGIN%/}"

if ! [[ "$ORIGIN" =~ ^https:// ]]; then
  echo "✗ --origin must start with https://" >&2
  exit 1
fi

# Prefer the current GitHub remote for SITE_REPO_URL after customize.
# SITE_TEMPLATE_REF / create.sh always point at the upstream template (not this product repo).
REPO_URL=""
TEMPLATE_REF="mzworthington/react-cloudflare-template"
if command -v gh >/dev/null 2>&1 && gh auth status >/dev/null 2>&1; then
  REPO_URL="$(gh repo view --json url -q .url 2>/dev/null || true)"
fi
if [[ -z "$REPO_URL" ]]; then
  REPO_URL="$(git remote get-url origin 2>/dev/null | sed -E 's#git@github.com:#https://github.com/#; s#\.git$##' || true)"
fi
if [[ -z "$REPO_URL" ]]; then
  REPO_URL="https://github.com/${TEMPLATE_REF}"
fi

echo "→ Customizing project"
echo "   name:        $NAME"
echo "   slug:        $SLUG"
echo "   description: $DESCRIPTION"
echo "   tagline:     $TAGLINE"
echo "   origin:      $ORIGIN"
echo "   repo:        $REPO_URL"

CUSTOMIZER="${CUSTOMIZE_PRODUCT:-$ROOT/bin/customize-product.py}"
if [[ ! -f "$CUSTOMIZER" ]]; then
  sibling="$(cd "$ROOT/.." && pwd)/react-cloudflare-template/bin/customize-product.py"
  if [[ -f "$sibling" ]]; then
    CUSTOMIZER="$sibling"
  fi
fi
if [[ ! -f "$CUSTOMIZER" ]]; then
  echo "✗ shared customizer not found (bin/customize-product.py or CUSTOMIZE_PRODUCT)" >&2
  exit 1
fi

python3 "$CUSTOMIZER" \
  --root "$ROOT" \
  --name "$NAME" \
  --slug "$SLUG" \
  --description "$DESCRIPTION" \
  --tagline "$TAGLINE" \
  --origin "$ORIGIN" \
  --repo-url "$REPO_URL" \
  --template-ref "$TEMPLATE_REF" \
  --from-slug "$FROM_SLUG"

echo
echo "✓ Project customized."
echo
echo "Next:"
echo "  1. bin/setup-dev-env.sh"
echo "  2. cd app && pnpm dev"
echo "  3. Fill in README.md placeholders; review app/src/siteConfig.ts"
echo "  4. When ready for hosting, set accountId, zoneId, and pagesHostnames"
echo "     in infra/cloudflare/hosting.yaml (init cleared the template values):"
echo "       cp .env.example .env   # set DOMAIN, PAGES_HOSTNAMES, tokens"
echo "       setup-cloudflare-hosting"
echo "       # Or: DOMAIN=example.com PAGES_HOSTNAMES=app.example.com \\"
echo "       #     PAGES_PROJECT_NAME=$SLUG PULUMI_STACK=prod setup-cloudflare-hosting"
echo
echo "Tip: commit the customization as its own change before feature work."
echo "Note: scripts/create.sh stays only on the template repo; it is removed here."
