#!/usr/bin/env bash
# Installs the skills from this checkout the way `npx skills add` does, into an empty project,
# and checks that every file arrives unchanged.
#
#   npm ci --prefix .github/checks && bash .github/checks/check-install.sh
set -euo pipefail

checks="$(cd "$(dirname "$0")" && pwd)"
repo="$(cd "$checks/../.." && pwd)"
work="$(mktemp -d)"
trap 'rm -rf "$work"' EXIT

# Install from a copy of the tracked files, so nothing left over in the checkout can help it pass.
mkdir "$work/repo" "$work/project" "$work/home"
git -C "$repo" ls-files -z | tar -C "$repo" --null -T - -cf - | tar -C "$work/repo" -xf -

cd "$work/project"
HOME="$work/home" DISABLE_TELEMETRY=1 "$checks/node_modules/.bin/skills" \
  add "$work/repo" --skill '*' --agent claude-code --project --copy --yes </dev/null

for skill in "$work"/repo/skills/*/; do
  name="$(basename "$skill")"
  diff -r "$skill" "$work/project/.claude/skills/$name"
  echo "ok: $name installed with every file"
done
