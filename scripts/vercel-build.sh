#!/usr/bin/env bash
# One Vercel project serves everything:
#   /       the HTML prototype
#   /cms/   the Persimon CMS (Next.js static export)
#   /app/   the Flutter app's web preview, when a build is present
set -euo pipefail
rm -rf dist && mkdir -p dist
cp index.html lofi.html dist/
cp -r img anim design dist/
(cd cms && NEXT_PUBLIC_BASE_PATH=/cms npx next build)
cp -r cms/out dist/cms
# Flutter web preview (needs app/web, which CI generates). Never blocks the deploy.
if [ -d app/web ]; then
  (
    git clone --depth 1 -b stable https://github.com/flutter/flutter.git /tmp/flutter >/dev/null 2>&1
    cd app && /tmp/flutter/bin/flutter build web --release --base-href /app/ --no-web-resources-cdn
  ) && cp -r app/build/web dist/app || echo "Flutter web build skipped"
fi
echo "Built: $(find dist -type f | wc -l) files"
