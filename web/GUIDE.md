# Kanaad website: build and launch guide

Everything is free. No credit card is needed anywhere.

```
kanaad/
├─ site/                 <- the website (this is what gets published)
│  ├─ index.html         structure and text
│  ├─ style.css          look and feel
│  ├─ script.js          form logic (frontend)
│  └─ assets/            logo.png, favicon.png
├─ backend/Code.gs       the contact-form backend (runs on Google)
└─ GUIDE.md              this file
```

**How the pieces connect**

```
Visitor fills form -> script.js -> (HTTPS POST) -> Google Apps Script (Code.gs)
                                                      ├─ saves row in Google Sheet
                                                      └─ emails kanadquantum@gmail.com
```
The website itself is only static files, hosted on GitHub Pages.

---

## Part 0: Preview locally
Open a terminal in the `site` folder:
```
cd D:\quantum\kanaad\site
python -m http.server 8000
```
Open http://localhost:8000. Edit a file, refresh the browser, and see the change. Stop the server with Ctrl+C.

Good first experiments for learning:
- In `style.css`, change `--accent` to another colour.
- In `index.html`, add a sixth service card (copy one `<article class="card">`).

---

## Part 1: Create the backend (Google Apps Script)

1. Log in to Google with **kanadquantum@gmail.com** (the account that should own the data).
2. Go to https://sheets.new to create a blank spreadsheet. Name it `Kanaad Contact Messages`.
3. In the sheet menu: **Extensions -> Apps Script**. An editor opens.
4. Delete the existing code. Paste the full contents of `backend/Code.gs`. Click **Save** (disk icon).
5. In the function dropdown at the top, choose **testSetup** and click **Run**.
   - Google asks for permission: Review permissions -> choose your account -> *Advanced* -> *Go to project (unsafe)* -> Allow. (It says "unsafe" only because it is your own unverified script.)
   - Check: a "Messages" tab with a test row appears in the sheet, and a test email arrives in your inbox.
6. **Deploy -> New deployment**
   - Click the gear icon next to "Select type" -> **Web app**
   - Execute as: **Me**
   - Who has access: **Anyone**
   - Click **Deploy**, then **copy the Web app URL** (it looks like `https://script.google.com/macros/s/AKfy.../exec`).
7. Test: paste that URL in a browser tab. You should see `{"ok":true,"service":"kanaad-contact"}`.

> If you later edit `Code.gs`, you must do **Deploy -> Manage deployments -> pencil icon -> Version: New version -> Deploy**. The URL stays the same. Saving alone does not update the live version.

---

## Part 2: Connect frontend to backend
Open `site/script.js` and replace the placeholder:
```js
const BACKEND_URL = "https://script.google.com/macros/s/AKfy.../exec";
```
Test locally (Part 0): submit the form. You should see the success message, a new row in the sheet, and an email.

This URL is safe to keep public. It can only do what `doPost` allows, which is to add a message. Spam is limited by the honeypot field and by validation. Google also caps free email sending at about 100 per day.

---

## Part 3: Publish free on GitHub Pages

### 3a. Install tools (once)
- Git: https://git-scm.com (you already have it)
- A GitHub account: https://github.com/signup

### 3b. Create the repository
1. On GitHub click **New repository**. Name: `kanaad-website`. Set it to **Public**. Do not add a README. Click Create.
2. In a terminal:
```
cd D:\quantum\kanaad
git init
git add site GUIDE.md backend
git commit -m "Initial Kanaad website"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/kanaad-website.git
git push -u origin main
```
(GitHub will ask you to sign in in the browser the first time.)

> Do not add the large original `KANAAD profile image@2x.png` to the repo. The command above avoids it on purpose, since it is not needed.

### 3c. Turn on Pages
GitHub Pages can publish the repository root or `/docs`, but not `/site`. The easiest fix is to rename the folder:
```
cd D:\quantum\kanaad
git mv site docs
git commit -m "Rename site to docs for GitHub Pages"
git push
```
Then on GitHub: **Settings -> Pages -> Build and deployment -> Source: Deploy from a branch -> Branch: `main`, Folder: `/docs` -> Save.**

After 1 to 2 minutes your site is live at:
**https://YOUR-USERNAME.github.io/kanaad-website/**

Share that link. To update the site later: edit files, then
```
git add -A
git commit -m "Describe your change"
git push
```
and it republishes automatically in about a minute.

---

## Part 4 (optional): A proper domain
`kanaad.com` style domains cost money (about $10 to $15 a year). The free `github.io` address works fine to start. When you buy a domain, go to Settings -> Pages -> Custom domain and follow GitHub's DNS instructions. HTTPS is free and automatic.

Also worth doing for visibility:
- Add the site link to your LinkedIn company page and email signature.
- Search Google for `site:yourusername.github.io` after a few days. For faster indexing, add the site to Google Search Console (free).

---

## Troubleshooting
| Problem | Fix |
|---|---|
| Page shows but CSS is missing | File names are case sensitive on GitHub: `style.css` must match exactly. |
| Form says "not connected yet" | `BACKEND_URL` is still the placeholder. |
| Form error "Could not send" | The deployment access must be **Anyone**; re-deploy as a **New version**. |
| No email arrives | Check the spam folder; run `testSetup` again; see Apps Script -> **Executions** for errors. |
| Change not visible after push | Wait 1 to 2 minutes and hard refresh with Ctrl+F5. |

## Things to check before announcing
- Replace placeholder wording only if you want to. The text is exactly what you provided, with one small fix: "Simulation quantum channels" became "Simulation of quantum channels".
- Add a real company address or LinkedIn link in the footer if you have one.
- Consider adding a privacy note under the form, since you collect names and emails.
