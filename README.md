# Forex Bootcamp — ONG_SLEEZY × TECHNICAL WEALTH

Modern web app for the forex bootcamp: landing page, registration with banking details and POP upload, and **members-only access** to live links (Zoom / YouTube). Colours: **red, white, black**. Database: **Excel**.

---

## What’s included

- **Home page** — Hero, collaboration, features (Daily Live Trading, Daily Lessons, Weekend Synthetics), pricing (R3 000), contact (068 548 4362, 079 771 0849).
- **Registration** — Form (name, email, cell) + **banking details** + **proof of payment (POP) upload**. On submit, data is stored in Excel and POP in `server/uploads/`.
- **Member Access** — Only **registered** members can see the live links. They enter their **registered email**; if found, they get the Zoom (and optional lessons) link.
- **Backend** — Node.js server: writes registrations to **`bootcamp.xlsx`** (project root), stores POP files, and checks membership for the access page.

---

## 1. Set your banking details

Edit **`register.html`** and replace the placeholders in the “Banking Details” section with your real details:

- `[Your Bank Name]` → e.g. FNB, Standard Bank
- `[Account Name]` → account holder name
- `[Account Number]` → account number
- `[Branch Code]` → branch code

Search for `id="bankName"`, `id="accountName"`, `id="accountNumber"`, `id="branchCode"` and update the text inside the corresponding `<span>` elements.

---

## 2. Run the server (for registration and member access)

Registration and Member Access need the backend so that data goes to Excel and links are only shown to registered members.

```bash
cd server
npm install
npm start
```

Then open: **http://localhost:3001**

- Use the site from this URL so that the registration form and member gate call the API correctly.

---

## 3. Member Access link (what to share with members)

**The link members use to get their Zoom/Lessons URLs:**

- **Local:** `http://localhost:3001/member-access.html`
- **Live site:** `https://your-domain.com/member-access.html` (use your real domain)

They open that page, enter the **email they used to register**, and—if they’re registered with POP confirmed—they see the Live Zoom and Lessons links. No separate “member access link” to generate; one page for everyone, gated by email.

---

## 4. Set the live links (Zoom / Lessons) members see

Only **registered** users see these links after entering their email on the Member Access page.

**Option A – Excel (recommended)**  
1. Run the server once so it creates **`bootcamp.xlsx`** in the project root (if it doesn’t exist).  
2. Open **`bootcamp.xlsx`**.  
3. Go to the **Config** sheet.  
4. In the **Key** / **Value** columns set:
   - **LiveZoomLink** → e.g. your Zoom meeting URL for daily live.
   - **LessonsLink** → e.g. Zoom for lessons, or a YouTube **unlisted** link for lessons/synthetics.

**Option B – Environment variables**  
When starting the server:

- `LIVE_ZOOM_LINK=https://zoom.us/j/...`
- `LESSONS_LINK=https://zoom.us/j/...` or your YouTube unlisted URL

---

## 5. YouTube vs Zoom for “only registered” access

- **Zoom** — You share one meeting link only with registered people (e.g. via this Member Access page). Only people who have the link can join; you can also use a meeting password.
- **YouTube** — You can set a stream to **Unlisted** so only people with the link can see it. The link can be shown on the Member Access page after email verification. Anyone who gets the link could share it, so treat it like a “secret link” you give only to members.

So: **Zoom** = best for true “registered only” live. **YouTube** = fine for lessons/synthetics if you’re okay with “link-only” access; use the same Member Access page to reveal the link after email check.

---

## 6. File layout

```
forex-bootcamp/
├── index.html          # Home
├── register.html       # Registration + banking + POP upload
├── member-access.html  # Members-only link gate (share this URL with members)
├── bootcamp.xlsx       # Registrations + Config sheet (LiveZoomLink, LessonsLink)
├── css/
│   ├── styles.css      # Main theme (red/white/black)
│   ├── register.css
│   └── member-access.css
├── js/
│   ├── app.js          # Nav, animations
│   ├── register.js     # Form submit, POP
│   └── member-access.js # Email check, show links
├── server/
│   ├── server.js       # Express, Excel, multer
│   ├── package.json
│   ├── data/           # (optional; Excel is bootcamp.xlsx in root)
│   └── uploads/        # POP files
└── README.md
```

---

## 7. Quick test

1. Replace banking placeholders in `register.html`.
2. `cd server && npm install && npm start`
3. Open http://localhost:3001 → Register → fill form, upload a POP image/PDF → submit.
4. Open **Member Access** (link in nav or `http://localhost:3001/member-access.html`), enter the **same email** → you should see the live links (after you set them in **bootcamp.xlsx** Config sheet or env).

---

---

## Deploy (Render only)

Deploy the full app (frontend + backend) on **Render** as one Web Service. See **[DEPLOY.md](DEPLOY.md)** for steps (push to [GitHub](https://github.com/NyarieN/forex-bootcamp), then connect the repo to Render). Optional: use the **Blueprint** and `render.yaml` for one-click setup.

---

Contacts on site: **068 548 4362** | **079 771 0849**
