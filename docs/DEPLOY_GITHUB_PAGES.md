# Publishing on GitHub Pages (free, no credit card)

The project is already ready: `vite.config.js` uses `base: './'` and the app uses `HashRouter`
(`https://USER.github.io/REPO/#/profile`), so it works from a sub-folder with no extra config.
The workflow `.github/workflows/deploy.yml` builds and publishes automatically.

## Before you publish — about the demo login

The demo email/password live in the JavaScript bundle (`src/auth/credentials.js`). Anyone who opens the
site can read them. This is fine for a **demo**; it is **not security**. Do not reuse a real password,
and do not put real resident data in the repo/site (the data shown now is demo data).
If you want the repo private: GitHub Pages from private repos needs a paid plan, so keep it public
(demo data only) or use Cloudflare Pages / Netlify (free, also support private repos).

## Steps

1. **Create the repo**: github.com → _New repository_ → name e.g. `baja-malibu-map` → Public →
   do NOT add README/.gitignore (the project has them) → _Create_.
2. **Unzip** the project and open a terminal inside the `residence-map` folder.
3. **Check it locally (optional)**: `npm ci`, then `npm run build && npm run preview`.
4. **Push the code** (replace USER and REPO):
   ```bash
   git init -b main
   git add .
   git commit -m "Baja Malibú map v0.5.0"
   git remote add origin https://github.com/USER/REPO.git
   git push -u origin main
   ```
   If asked to log in, use your GitHub username and a **Personal Access Token** as password
   (Settings → Developer settings → Personal access tokens → _Fine-grained_ → repo _Contents: read/write_,
   _Workflows: read/write_), or sign in with GitHub Desktop / `gh auth login`.
5. **Enable Pages**: repo → _Settings_ → _Pages_ → _Build and deployment_ → Source: **GitHub Actions**.
6. **Run the deploy**: repo → _Actions_ → _Deploy to GitHub Pages_ → wait for the green check
   (if it did not start, click _Run workflow_). First run takes ~2 minutes.
7. **Open** `https://USER.github.io/REPO/` (also shown in the workflow's _deploy_ step).

## Updating later

Edit → `git add . && git commit -m "message" && git push`. Each push to `main` republishes.
Tip: work in branches (`git switch -c feature/chat`) and merge via Pull Request to keep versions tidy;
tag releases with `git tag v0.5.0 && git push --tags`.

## Troubleshooting

- Blank page / 404 on assets: confirm `base: './'` in `vite.config.js` and that Pages source is _GitHub Actions_.
- Workflow fails at `npm ci`: make sure `package-lock.json` was committed.
- Fails at tests: run `npm test` locally; the deploy stops on purpose if a test fails.
- Pushing `.github/workflows` rejected: your token needs the _workflow_ permission.
- The 3D map needs WebGL; very old devices/browsers may show a fallback.

## Other free options (no card)

| Option                                                                                                                  | Good for                              | Notes                                              |
| ----------------------------------------------------------------------------------------------------------------------- | ------------------------------------- | -------------------------------------------------- |
| **GitHub Pages**                                                                                                        | Your case: static site + versioning   | Public repo on free plan; custom domain possible   |
| Cloudflare Pages                                                                                                        | Fast global CDN, private repos        | Connect repo; build `npm run build`, output `dist` |
| Netlify                                                                                                                 | Easiest drag-and-drop of `dist`       | Free tier with limits                              |
| Vercel                                                                                                                  | Great for later full-stack (Next/API) | Hobby plan is non-commercial only                  |
| For a future backend (real login, payments, chat) you will need a server/BaaS; the static host stays for the front end. |
