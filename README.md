# Style Studio (Vercel)

Photo → gender → hair / beard / both → AI-generated look with front, back, side and top views.
The Pollinations API key stays on the server (`api/generate.js`) and is never sent to the browser.

## Files
- `public/index.html` – the web page (step-by-step wizard)
- `public/styles.json` – all hairstyles and beard styles with their descriptions
- `api/generate.js` – serverless function that holds the key and calls Pollinations
- `vercel.json`, `package.json` – Vercel settings
- `.env.example` – shows the environment variables to set

## Deploy
1. Put this folder in a GitHub repo (the `.gitignore` already keeps keys out) or use the Vercel CLI.
2. In Vercel: **Add New → Project**, import the repo, leave all build settings empty, **Deploy**.
3. In **Project → Settings → Environment Variables** add:
   - `POLLINATIONS_API_KEY` = your `sk_…` key
   - `POLLINATIONS_MODEL` = `klein` (optional)
   Then **Redeploy** so the variables apply.
4. Open your Vercel URL. HTTPS also makes the live camera work.

## Test locally
`npm i -g vercel`, copy `.env.example` to `.env.local` and add your key, then run `vercel dev`.

## Keep your credit safe
- Never type the key into `index.html` or commit it to GitHub; use the environment variable.
- Create the Pollinations key limited to image models, and watch your Pollen balance.
- Anyone with your link can use your credit. Add Vercel Firewall rate limiting, or a password, before sharing widely.
- One full try-on = 5 images (or 1 if "Also show other views" is unticked).
