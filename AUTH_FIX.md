# GitHub Auth Fix — Required Before Push

Push failed because your machine is authenticated as **`mdsaifur-rahman-wbd`**, but the repo belongs to **`MdSaifurRahman`**.

## Fix (2 minutes)

Run these commands in your terminal:

```bash
# 1. Log out wrong account
gh auth logout -h github.com -u mdsaifur-rahman-wbd

# 2. Log in as MdSaifurRahman (repo owner)
gh auth login -h github.com -p https -w
gh auth setup-git

# 3. Push
cd "/Users/mrahman/Documents/DOCS/PROMPT WARS/cupops-ai"
./scripts/push.sh
```

## Verify

```bash
gh repo view MdSaifurRahman/CupOps-AI --json isEmpty,defaultBranchRef
# Expected: isEmpty=false, defaultBranchRef.name=main
```

## Local commit ready

All code is committed locally at `GIT_DIR=/tmp/cupops-ai-git`:

- `ef45eba` — Initial commit (31 files)
- `401911b` — Push/deploy scripts + doc updates

Nothing is on GitHub until you complete auth and run `./scripts/push.sh`.
