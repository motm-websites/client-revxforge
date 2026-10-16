#!/bin/sh
# Adds the site's Google Tag Manager snippets to any pseo-pages/*.html that
# lacks them. The external PSEO publisher's template doesn't include GTM, so
# this runs on every deploy (see .github/workflows/deploy.yml) and can also be
# run by hand. Idempotent: each snippet is added only if its URL is absent.
# It only edits file contents, never git history, so sitemap dates are unaffected.

set -eu

ROOT_DIR=$(CDPATH= cd -- "$(dirname -- "$0")/.." && pwd)
PAGES_DIR="$ROOT_DIR/pseo-pages"
HEAD_SNIPPET=$(cat <<'EOF'
<!-- Google Tag Manager -->
<script>(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
})(window,document,'script','dataLayer','GTM-K65WGQGM');</script>
<!-- End Google Tag Manager -->
EOF
)
BODY_SNIPPET=$(cat <<'EOF'
<!-- Google Tag Manager (noscript) -->
<noscript><iframe src="https://www.googletagmanager.com/ns.html?id=GTM-K65WGQGM"
height="0" width="0" style="display:none;visibility:hidden"></iframe></noscript>
<!-- End Google Tag Manager (noscript) -->
EOF
)
export HEAD_SNIPPET BODY_SNIPPET

added=0
for page in "$PAGES_DIR"/*.html; do
  [ -f "$page" ] || continue
  need_head=1; need_body=1
  grep -q 'googletagmanager.com/gtm.js' "$page" && need_head=0
  grep -q 'googletagmanager.com/ns.html' "$page" && need_body=0
  [ "$need_head$need_body" = "00" ] && continue

  tmp="$page.gtm.$$"
  # Insert right after the first opening <head ...> / <body ...> tag.
  # Keep the file's original final-newline state (publisher pages have none).
  eol=0; [ -z "$(tail -c 1 "$page")" ] && eol=1
  awk -v nh="$need_head" -v nb="$need_body" -v eol="$eol" '
    BEGIN { hs = ENVIRON["HEAD_SNIPPET"]; bs = ENVIRON["BODY_SNIPPET"] }
    nh && !dh && match($0, /<head([ \t][^>]*)?>/) {
      $0 = substr($0, 1, RSTART + RLENGTH - 1) "\n" hs (substr($0, RSTART + RLENGTH) == "" ? "" : "\n" substr($0, RSTART + RLENGTH)); dh = 1
    }
    nb && !db && match($0, /<body([ \t][^>]*)?>/) {
      $0 = substr($0, 1, RSTART + RLENGTH - 1) "\n" bs (substr($0, RSTART + RLENGTH) == "" ? "" : "\n" substr($0, RSTART + RLENGTH)); db = 1
    }
    { printf "%s%s", (NR > 1 ? "\n" : ""), $0 }
    END { if (eol) printf "\n"; if ((nh && !dh) || (nb && !db)) exit 3 }
  ' "$page" > "$tmp" || { rm -f "$tmp"; echo "Skipped $(basename "$page"): no <head>/<body> tag found" >&2; continue; }
  mv -f "$tmp" "$page"
  added=$((added + 1))
done

echo "Added GTM to $added PSEO page(s)"
