#!/bin/bash
set -eu
dest=$(mktemp -d "$PWD/.pages-XXXXXX")
mkdir "$dest/app"
cp app/*.{ts,tsx,css} "$dest/app/"
cp -r public postcss.config.mjs tsconfig.json package.json "$dest/"
ln -s "$PWD/node_modules" "$dest/node_modules"
cd "$dest"
echo 'export default {output:"export",basePath:"/MkNails",experimental:{cpus:2}};' > next.config.mjs
echo 'export const dynamic="force-static";export default function sitemap(){return [{url:"https://falmonmickael260-commits.github.io/MkNails/"}]}' > app/sitemap.ts
NEXT_PUBLIC_PAGES=yes node_modules/.bin/next build --webpack
touch out/.nojekyll
