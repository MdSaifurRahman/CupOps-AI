#!/bin/bash
# Deploy CupOps AI to Vercel
set -e

PROJECT_DIR="$(cd "$(dirname "$0")/.." && pwd)"
cd "$PROJECT_DIR"

echo "==> Deploying from $PROJECT_DIR"

if ! command -v vercel &>/dev/null; then
  echo "Installing Vercel CLI..."
  npm i -g vercel
fi

echo "==> Run vercel login if not authenticated"
vercel whoami 2>/dev/null || vercel login

echo "==> Deploying (production)..."
vercel --prod

echo ""
echo "IMPORTANT: Set GEMINI_API_KEY in Vercel project settings:"
echo "  https://vercel.com/dashboard → Project → Settings → Environment Variables"
echo ""
echo "Then update README.md Live Demo URL and run: ./scripts/push.sh"
