#!/bin/sh
# Generates /pseo-sitemap.xml from the pages currently in /pseo-pages.
# Run on every deploy (see .github/workflows/deploy.yml), so newly published
# PSEO pages appear automatically. The output file is git-ignored.
#
# A file is listed only if it is a top-level pseo-pages/*.html file with a
# lowercase-hyphenated slug, is an HTML document, and is not marked noindex.
# <lastmod> comes only from that page's own "pseo: " commits (see below), so
# regenerating on every deploy yields the same dates for unchanged pages.

set -eu

SITE_URL="https://revxforge.com"
ROOT_DIR=$(CDPATH= cd -- "$(dirname -- "$0")/.." && pwd)
PAGES_DIR="$ROOT_DIR/pseo-pages"
OUT_FILE="$ROOT_DIR/pseo-sitemap.xml"
TMP_FILE="$OUT_FILE.tmp.$$"

# In a shallow clone the oldest fetched commit appears to add every page, so
# every <lastmod> would collapse to that one date. Keep the existing sitemap.
if [ "$(git -C "$ROOT_DIR" rev-parse --is-shallow-repository 2>/dev/null || true)" = "true" ]; then
  echo "Refusing to generate $OUT_FILE: shallow git clone (run 'git fetch --unshallow')." >&2
  exit 1
fi

trap 'rm -f "$TMP_FILE"' EXIT

{
  printf '%s\n' '<?xml version="1.0" encoding="UTF-8"?>'
  printf '%s\n' '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'

  for page in "$PAGES_DIR"/*.html; do
    [ -f "$page" ] || continue
    file=$(basename -- "$page")
    slug=${file%.html}

    # Only clean slugs (also guarantees one URL per page and XML-safe output).
    printf '%s' "$slug" | grep -Eq '^[a-z0-9]+(-[a-z0-9]+)*$' || continue
    grep -qi '<html' "$page" || continue
    grep -Eqi '<meta[^>]+noindex' "$page" && continue

    # lastmod = date of the last *content* commit for this page: commits whose
    # subject starts with "pseo: " (what the PSEO publisher writes on publish/
    # update). Site-wide edits that happen to touch every page (GTM, canonical
    # tags, nav, styles) don't use that prefix, so they never move these dates.
    # To intentionally bump one page's date by hand, commit it as "pseo: ...".
    lastmod=$(git -C "$ROOT_DIR" log -1 --format=%cs --grep='^pseo: ' -- "pseo-pages/$file" 2>/dev/null || true)
    # No publisher commit (page added by hand): use the commit that first added it.
    [ -n "$lastmod" ] || lastmod=$(git -C "$ROOT_DIR" log --diff-filter=A --format=%cs -- "pseo-pages/$file" 2>/dev/null | tail -n 1 || true)
    # Still unknown (e.g. not committed yet): omit <lastmod> rather than guess.
    printf '%s' "$lastmod" | grep -Eq '^[0-9]{4}-[0-9]{2}-[0-9]{2}$' || lastmod=""

    printf '  <url>\n'
    printf '    <loc>%s/pseo-pages/%s</loc>\n' "$SITE_URL" "$file"
    [ -n "$lastmod" ] && printf '    <lastmod>%s</lastmod>\n' "$lastmod"
    printf '  </url>\n'
  done

  printf '%s\n' '</urlset>'
} > "$TMP_FILE"

# Atomic replace so the web server never serves a half-written file.
mv -f "$TMP_FILE" "$OUT_FILE"
trap - EXIT

echo "Wrote $(grep -c '<loc>' "$OUT_FILE") PSEO URLs to $OUT_FILE"
