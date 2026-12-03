#!/bin/sh
# Start a new model from the kit's starter: sh kit/new-model.sh <name>     (or: npm run new -- <name>)
# Makes models/<name>-<today>/ with the starter's viewer, model, check and README, ready to replace the fixture.
set -eu
here=$(cd "$(dirname "$0")/.." && pwd)
name=${1:-}
case "$name" in
  ''|*[!a-z0-9-]*) echo "Give the model a name in lower case, with hyphens: sh kit/new-model.sh villa-savoye" >&2; exit 2 ;;
esac
dest="$here/models/$name-$(date +%Y-%m-%d)"
if [ -e "$dest" ]; then echo "$dest already exists; nothing was changed." >&2; exit 1; fi
mkdir -p "$dest"
cp "$here/kit/starter/index.html" "$here/kit/starter/model.js" "$here/kit/starter/verify.mjs" "$dest/"
sed "s/{{NAME}}/$name/g; s/{{DATE}}/$(date +%Y-%m-%d)/g" "$here/kit/starter/README.template.md" > "$dest/README.md"
echo "Made $dest"
echo "Next: fill model.js's figures from your sources, then: node $dest/verify.mjs"
