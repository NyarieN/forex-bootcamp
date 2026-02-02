# Deploy on Render (frontend + backend)

Deploy the full app (site + API) on Render as one Web Service.

---

## 1. Push your code to GitHub

Repo: [https://github.com/NyarieN/forex-bootcamp](https://github.com/NyarieN/forex-bootcamp)

```bash
cd c:\Users\NN\Documents\KaiFlow\forex-bootcamp

git init
git add .
git commit -m "Initial commit: forex bootcamp"
git branch -M main
git remote add origin https://github.com/NyarieN/forex-bootcamp.git
git push -u origin main
```

If the repo already has commits (e.g. README):

```bash
git remote add origin https://github.com/NyarieN/forex-bootcamp.git
git pull origin main --allow-unrelated-histories
git push -u origin main
```

---

## 2. Deploy on Render

### Option A: Use the Blueprint (render.yaml)

1. Go to [render.com](https://render.com) and sign in with GitHub.
2. **New** → **Blueprint**.
3. Connect the **NyarieN/forex-bootcamp** repo.
4. Render will read `render.yaml` and create the Web Service with the right build/start commands.
5. Click **Apply**.

### Option B: Create the Web Service manually

1. Go to [render.com](https://render.com) and sign in with GitHub.
2. **New** → **Web Service**.
3. Connect **NyarieN/forex-bootcamp**.
4. Settings:
   - **Name:** `forex-bootcamp` (or any name)
   - **Root Directory:** leave **empty**
   - **Runtime:** Node
   - **Build Command:** `cd server && npm install`
   - **Start Command:** `cd server && node server.js`
5. **Create Web Service**.

---

## 3. Your live site

After the first deploy, your site is at:

- **Home:** `https://<your-service-name>.onrender.com/`
- **Register:** `https://<your-service-name>.onrender.com/register.html`
- **Member Access:** `https://<your-service-name>.onrender.com/member-access.html`

You can set a custom domain in Render (Dashboard → your service → Settings → Custom Domain).

---

## 4. Config (Zoom / Lessons links)

On Render the app creates `bootcamp.xlsx` on first run (no Excel in the repo). To set live Zoom and lessons links:

- **Option A:** Add env vars in Render: **Dashboard** → your service → **Environment** → add `LIVE_ZOOM_LINK` and `LESSONS_LINK` (full URLs).
- **Option B:** Use a database or persistent disk later; for now env vars are the easiest.

---

## 5. Note on free tier

On the free tier, Render’s filesystem is ephemeral: `bootcamp.xlsx` and uploaded POP files can be lost on redeploy or restart. For long-term data, use a paid plan with a persistent disk or add a database later.
