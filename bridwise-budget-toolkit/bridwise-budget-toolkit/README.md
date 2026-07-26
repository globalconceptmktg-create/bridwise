# Bridwise — Wedding Budget Toolkit

A ready-to-deploy React app. This project has already been tested and builds successfully.

## How to launch it (no coding required)

### Step 1 — Create a GitHub repo
1. Go to https://github.com and sign in (create a free account if you don't have one).
2. Click the **+** icon (top right) → **New repository**.
3. Name it `bridwise-budget-toolkit`, keep it **Public** or **Private** (either works), click **Create repository**.
4. On the next page, click **"uploading an existing file"**.
5. Drag in every file and folder from this project **except** the `node_modules` and `dist` folders (you won't have those unless you ran the build yourself — if you only unzip and upload, they won't exist yet).
6. Click **Commit changes**.

### Step 2 — Deploy on Vercel
1. Go to https://vercel.com and sign up using your GitHub account.
2. Click **Add New... → Project**.
3. Select the `bridwise-budget-toolkit` repo you just created.
4. Vercel will auto-detect it's a Vite project — leave all settings as default.
5. Click **Deploy**. In under a minute, you'll get a live link like:
   `https://bridwise-budget-toolkit.vercel.app`

That link is what you send to buyers after purchase.

### Step 3 (optional) — Add your own domain
1. Buy a domain (e.g. `bridwise.com`) from Namecheap, GoDaddy, or similar (~₱700–900/year).
2. In your Vercel project, go to **Settings → Domains**, add your domain.
3. Vercel will show you 1–2 DNS records to add at your domain registrar (Namecheap/GoDaddy).
4. Add those records in your registrar's DNS settings. It usually takes effect within a few hours.

## Updating the app later
Any time you want to change something:
1. Edit the file in `src/App.jsx` (or ask Claude to make the edit and give you the updated file).
2. Upload the changed file to your GitHub repo (GitHub will let you replace individual files).
3. Vercel automatically redeploys within about a minute — no extra steps needed.

## What's inside
- `src/App.jsx` — the entire app (all budget tracking logic, UI, and branding)
- `src/main.jsx` — mounts the app into the page
- `index.html` — page shell, loads Tailwind CSS via CDN
- Data is saved in the buyer's own browser (localStorage) — private to each person, no backend or database needed
