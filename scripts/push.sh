#!/bin/bash
# Push CupOps AI to https://github.com/MdSaifurRahman/CupOps-AI
set -e

PROJECT_DIR="$(cd "$(dirname "$0")/.." && pwd)"
GIT_DIR="${GIT_DIR:-/tmp/cupops-ai-git}"

export GIT_DIR
export GIT_WORK_TREE="$PROJECT_DIR"

echo "==> Project: $PROJECT_DIR"
echo "==> Git dir: $GIT_DIR"

# Check GitHub auth — must be MdSaifurRahman, not mdsaifur-rahman-wbd
if command -v gh &>/dev/null; then
  echo "==> Checking GitHub CLI auth..."
  if ! gh auth status &>/dev/null; then
    echo "ERROR: gh auth failed. Run:"
    echo "  gh auth logout -h github.com -u mdsaifur-rahman-wbd  # if wrong account"
    echo "  gh auth login -h github.com"
    echo "  gh auth setup-git"
    exit 1
  fi
  gh auth status
fi

# Init git if needed
if [ ! -d "$GIT_DIR/refs" ]; then
  echo "==> Initializing git..."
  git -c commit.gpgsign=false init -b main
fi

# Stage and commit (skip GPG signing)
git add -A
if git diff --cached --quiet 2>/dev/null && git rev-parse HEAD &>/dev/null; then
  echo "==> No changes to commit"
else
  git -c commit.gpgsign=false commit -m "CupOps AI: FIFA 2026 command center" || true
fi

# Set remote
git remote remove origin 2>/dev/null || true
git remote add origin https://github.com/MdSaifurRahman/CupOps-AI.git

echo "==> Pushing to main..."
git push -u origin main

echo ""
echo "SUCCESS: https://github.com/MdSaifurRahman/CupOps-AI"
echo "Next: Deploy on Vercel — see SUBMISSION.md Step 4"
