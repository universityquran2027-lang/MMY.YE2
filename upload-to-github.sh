#!/usr/bin/env bash
set -e
cd "$(dirname "$0")"
REPO=https://github.com/universityquran2027-lang/MMY.YE1.git
[ -d .git ] || git init
git add -A
git commit -m "MMY.YE v1.9.0" || true
git branch -M main
git remote remove origin 2>/dev/null || true
git remote add origin "$REPO"
git pull --no-rebase origin main --allow-unrelated-histories -X ours --no-edit || true
git push -u origin main
