# FinQuest / MoneyVerse (Hackathon demo)

Lightweight frontend (HTML/Tailwind/vanilla JS) with a small Node/Express backend scaffold (in `backend/`).

What this repo contains
- `index.html`, `signup.html`, `trading.html`, small frontend assets.
- `api.js` - client helper used by frontend to call the backend.
- `backend/` - Express scaffold, routes, Supabase client, and helper scripts.

Quick start (frontend only)

1. Serve the project folder as static files and open `index.html` in the browser. For example:

```powershell
npx serve .
# or
python -m http.server 5500
```

2. Open http://localhost:5000 (or the port shown by the static server).

Notes
- The project uses Supabase for demo auth/expenses. Backend still contains Mongo models (local Mongo needed to run full backend).
- Do not commit your Supabase service_role key or any secret to this repo.

How to push to GitHub

1. Initialize git and create an initial commit (already automated in this project if you used the helper).
2. Create a GitHub repository and push. If you have GitHub CLI installed and are authenticated:

```powershell
gh repo create <your-username>/<repo-name> --public --source=. --remote=origin --push
```

Or add a remote manually and push:

```powershell
git remote add origin https://github.com/<your-username>/<repo-name>.git
git branch -M main
git push -u origin main
```
