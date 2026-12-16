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
# Flutter web preview at /app/ (needs app/web). Builds with Flutter if it can;
# otherwise uses the build that CI publishes to the app-preview branch. Never blocks the deploy.
if [ -d app/web ]; then
  if (
    command -v unzip >/dev/null || dnf install -y -q unzip >/dev/null 2>&1
    git clone -q --depth 1 -b stable https://github.com/flutter/flutter.git /tmp/flutter &&
    cd app && /tmp/flutter/bin/flutter build web --release --base-href /app/ --no-web-resources-cdn
  ); then
    cp -r app/build/web dist/app
  elif git clone -q --depth 1 -b app-preview https://github.com/mehradradfar/percimon.git /tmp/app-preview 2>/dev/null; then
    cp -r /tmp/app-preview/web dist/app && echo "Flutter web: used the CI build"
  else
    echo "Flutter web preview skipped"
  fi
fi
echo "Built: $(find dist -type f | wc -l) files"
