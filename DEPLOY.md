# Deploy portfolio to GitHub + Vercel

Your GitHub account: **[@kentsayyy](https://github.com/kentsayyy)**

## Part 1 — Push portfolio to GitHub (one-time)

If the repo `jk-portfolio` does not exist yet on GitHub:

1. Open [github.com/new](https://github.com/new)
2. Repository name: `jk-portfolio`
3. Visibility: **Public**
4. Do **not** add README, .gitignore, or license (we already have them)
5. Click **Create repository**

Then in PowerShell:

```powershell
cd "C:\Users\Jhon Kenneth\Projects\jk-portfolio"
git remote add origin https://github.com/kentsayyy/jk-portfolio.git
git push -u origin master
```

If `origin` already exists, use `git push -u origin master` only.

---

## Part 2 — Deploy on Vercel (free)

### Option A — Import from GitHub (recommended)

1. Push your portfolio to GitHub (Part 1)
2. Go to [vercel.com](https://vercel.com) and sign up / log in with **GitHub**
3. Click **Add New… → Project**
4. Select the **`jk-portfolio`** repository
5. Vercel auto-detects **Next.js** — leave settings as default:
   - Framework: Next.js
   - Build command: `npm run build`
   - Output: (default)
6. Click **Deploy**
7. Wait ~2 minutes — you get a URL like `https://jk-portfolio-xxx.vercel.app`

### Option B — Deploy from your PC (no GitHub)

```powershell
cd "C:\Users\Jhon Kenneth\Projects\jk-portfolio"
npx vercel
```

Follow prompts, log in with GitHub or email. Run `npx vercel --prod` for production URL.

---

## Part 3 — Custom domain (optional)

1. In Vercel: Project → **Settings → Domains**
2. Add your domain (e.g. `kennethaguilar.dev`)
3. Add the DNS records Vercel shows at your domain registrar
4. Wait for SSL (automatic)

---

## Your project repos on GitHub

| Project | GitHub URL | Status |
|---------|------------|--------|
| **Portfolio** | https://github.com/kentsayyy/jk-portfolio | Create repo, then push |
| AdaptLearn PH | https://github.com/kentsayyy/AdaptiveLearningSystem | Live |
| Product API | https://github.com/kentsayyy/ProductManagementSystemAPI | Live |
| POS | https://github.com/kentsayyy/POSSystem | Create repo, then push |
| Chaos Pendulum | https://github.com/kentsayyy/ChaosPendulum | Create repo, then push |
| Inventory | https://github.com/kentsayyy/InventoryManagementSystem | Live |
| GCash Simulator | https://github.com/kentsayyy/GcashActivity | Live |
| Event Orchestrator | https://github.com/kentsayyy/EventOrchestrator | Create repo, then push |
| Camera App | https://github.com/kentsayyy/CameraApp | Create repo, then push |

### Quick push (after creating empty repos)

```powershell
cd "C:\Users\Jhon Kenneth\Projects\jk-portfolio"
.\scripts\push-all-to-github.ps1
```

Create each missing repo at [github.com/new](https://github.com/new):
- Name exactly as in the table (e.g. `jk-portfolio`, `POSSystem`)
- **Public**
- **Do not** add README, .gitignore, or license

---

## GitHub CLI (optional, for future repos)

```powershell
gh auth login
gh repo create my-new-repo --public --source=. --push
```

Choose HTTPS and login via browser when asked.
