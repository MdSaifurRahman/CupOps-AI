# Submission Guide — PromptWars Virtual

Follow these steps to submit **CupOps AI** to the Hack2skill Portal.

## Prerequisites

- [ ] Google Antigravity installed — [antigravity.google](https://antigravity.google)
- [ ] Git installed — [Set up Git](https://docs.github.com/en/get-started/git-basics/set-up-git)
- [ ] Active GitHub account
- [ ] Google Gemini API key — [aistudio.google.com/apikey](https://aistudio.google.com/apikey)

## Step 1: Public GitHub Repository

Repository: [github.com/MdSaifurRahman/CupOps-AI](https://github.com/MdSaifurRahman/CupOps-AI) (public)

## Step 2: Push Code (Single Branch Only)

**If push fails with `Permission denied to mdsaifur-rahman-wbd`**, re-authenticate as `MdSaifurRahman`:

```bash
gh auth logout -h github.com -u mdsaifur-rahman-wbd
gh auth login -h github.com
gh auth setup-git
```

Then run the push script:

```bash
cd "/Users/mrahman/Documents/DOCS/PROMPT WARS/cupops-ai"
chmod +x scripts/push.sh
./scripts/push.sh
```

Or manually:

```bash
cd "/Users/mrahman/Documents/DOCS/PROMPT WARS/cupops-ai"

export GIT_DIR="/tmp/cupops-ai-git"
export GIT_WORK_TREE="$(pwd)"

git add -A
git -c commit.gpgsign=false commit -m "CupOps AI FIFA 2026 command center" || true
git remote add origin https://github.com/MdSaifurRahman/CupOps-AI.git
git push -u origin main
```

**Important:** Work only on `main`. Do not create feature branches.

## Step 3: Verify Repo Size

```bash
# After push, check on GitHub repo page (should show < 10 MB)
du -sh .git
```

Ensure `node_modules/` and `.env` are NOT committed (`.gitignore` handles this).

## Step 4: Deploy to Vercel

1. Go to [vercel.com/new](https://vercel.com/new)
2. Import your `cupops-ai` GitHub repo
3. Framework preset: **Vite**
4. Add environment variable: `GEMINI_API_KEY` = your Gemini API key
5. Deploy
6. Copy the live URL (e.g. `https://cupops-ai.vercel.app`)
7. Update `README.md` with the live demo URL and push again

## Step 5: Test Locally (Optional)

```bash
npm install
cp .env.example .env
# Add GEMINI_API_KEY to .env

# Option A: Vite only (fallback mode works without API)
npm run dev

# Option B: Full Gemini support
npx vercel dev
```

## Step 6: Publish Narrative Content

- Technical blog: edit and publish `BLOG.md` (Dev.to, Medium, or Hashnode)
- LinkedIn: edit and post `LINKEDIN.md` (build-in-public)

## Step 7: Submit on Hack2skill Portal

1. Log in to [Hack2skill Portal](https://hack2skill.com/event/pwvirtual1)
2. Navigate to **Prompt Wars Dashboard**
3. Go to **Submissions** tab
4. Paste: `https://github.com/MdSaifurRahman/CupOps-AI`
5. Submit

## Submission Rules Reminder

| Rule | Status |
|------|--------|
| Max 3 submission attempts | Reserve retries for fixes |
| Repo size < 10 MB | ~132 KB source (verified) |
| Public GitHub repo | [MdSaifurRahman/CupOps-AI](https://github.com/MdSaifurRahman/CupOps-AI) |
| Single branch only | Use `main` only |
| Built with Antigravity | Open project in Antigravity for iteration |

## Troubleshooting

**Gemini API errors:** Verify `GEMINI_API_KEY` is set in Vercel environment variables.

**Fallback mode showing:** API key missing or `/api/brief` not deployed. Use `vercel dev` locally or check Vercel function logs.

**Build fails:** Run `npm install && npm run build` locally to diagnose TypeScript errors.
