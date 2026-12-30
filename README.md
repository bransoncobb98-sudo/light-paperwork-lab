# Theatre Lighting Design & Paperwork Lab

Lighting paperwork for theatre students, live at **https://light.mytheatrelabs.com**.

Students set up hang positions with circuits and dimmer numbers (or load them from a venue), enter each instrument once on the worksheet, and get the plot preview, instrument schedule, channel hookup, patch, circuit list, gel cut list, equipment list and an error check.

## How it's built

| Part | Where | What it does |
|---|---|---|
| `index.html` | GitHub Pages, `light.mytheatrelabs.com` | The whole app, one file. Works on its own and saves on the device. |
| `api/` | Cloudflare Worker + D1 database, `api.mytheatrelabs.com` | Accounts, saved shows, and the shared venue library. |
| `.github/workflows/deploy-api.yml` | GitHub Actions | Deploys `api/` to Cloudflare whenever it changes on `main`. |

Students sign in with **Google** or with a **6-digit code emailed to them**. Both end up in the same account if the email matches. Shows are private to each account.

**Working together:** the person who starts a show can share it from Show & types and pick *Edit together* (everyone edits at once; changes merge within a few seconds) or *Take turns* (one editor at a time). Partners join with the 6-character share code. Turning in a shared show for a class turns it in for every partner enrolled in that class, and grading it grades all of them.

**Design tools:** *Beams & focus* works out throw, pool size and angle from each fixture type's spread, the position's trim height and the instrument's reach, and keeps a focus chart for every unit (focus point, shutter cuts, edge, photo). With a scale set on the ground plan, pools of light are drawn on the plot. *Cue sheet* builds cues with tracking levels and prints a cue sheet and tracking sheet. *Section* draws a side view with borders and front-row sightlines. *Color & gobos* prints a gel cut list, frame list, sheet-cutting diagrams and actual-size cutting templates.

**Console export:** Export & import → *Patch & cues as USITT ASCII* writes the patch, numeric groups and cues in the USITT ASCII format that ETC Eos-family and many other consoles can import. *Patch list (.csv)* is a spreadsheet of the same patch.

**Sound Lab, Props Lab, SM Lab and Costume Lab:** soundlab, propslab, smlab and costume.mytheatrelabs.com are sister sites built from this page's shared code (accounts, saving, sharing, history, classes, tutorial) plus their own pages in `sound/src/`, `props/src/`, `sm/src/` and `costume/src/`. `python3 sound/build.py` and `python3 props/build.py` rebuild them; the Deploy Sound Lab and Deploy Props Lab workflows do that and publish each one as a Cloudflare static site. Shows and assignments are tagged with the app they belong to; classes are shared across all three.

**History:** every show keeps a version every 10 minutes of work plus named versions (in the account, or on the device when signed out). Restore, open as a copy, or see what changed. Teachers can view the versions saved before a turn-in from the review screen. Old versions don't store the ground plan image or focus photos; restoring keeps the current ones.

Anyone signed in can submit a venue. It stays **pending** until a teacher approves it on the Venue tab. Teacher accounts are listed in `ADMIN_EMAILS` in `api/wrangler.toml`; a teacher's own venues publish right away.

## One-time setup

### 1. Cloudflare (required for accounts)

1. In Cloudflare, go to **My Profile → API Tokens → Create Token** and start from the **Edit Cloudflare Workers** template.
2. Add these permissions to it:
   - **Account → D1 → Edit**
   - **Zone → DNS → Edit**, for `mytheatrelabs.com` and `mchstheatre.com`
3. Create the token and copy it.
4. Copy your **Account ID** from the right side of any zone's Overview page in Cloudflare.
5. In this GitHub repo, go to **Settings → Secrets and variables → Actions → Secrets** and add:
   - `CLOUDFLARE_API_TOKEN`
   - `CLOUDFLARE_ACCOUNT_ID`
6. Go to **Actions → Deploy API → Run workflow**.

The workflow creates the `lightlab` database, sets up its tables, deploys the Worker and points `api.mytheatrelabs.com` at it. Once it's green, https://api.mytheatrelabs.com/health should show `{"ok":true,...}`.

### 2. Google sign-in

1. In [Google Cloud Console](https://console.cloud.google.com/), create a project (for example "Lighting Lab").
2. Set up the **OAuth consent screen**: External, app name "Theatre Lighting Design & Paperwork Lab", your email as the support contact.
3. Go to **APIs & Services → Credentials → Create credentials → OAuth client ID**:
   - Type: **Web application**
   - Authorized JavaScript origins: `https://light.mytheatrelabs.com`
4. Copy the **Client ID**. It ends in `.apps.googleusercontent.com` and is not a secret.
5. In this repo, go to **Settings → Secrets and variables → Actions → Variables** and add `GOOGLE_CLIENT_ID`.
6. Re-run **Deploy API**.

> **School accounts:** Google Workspace for Education blocks students under 18 from signing in to unapproved third-party apps by default. If students see "access blocked", either ask your school's Google admin to allow this app's client ID (Admin console → Security → API controls → App access control), or have students use the email code instead.

### 3. Emailed sign-in codes

The emailed codes are sent through [Resend](https://resend.com) (the free tier is plenty for a class).

1. Sign up at Resend and add the domain `light.mytheatrelabs.com`. Resend can add its DNS records to Cloudflare for you.
2. Create an API key with sending access.
3. Add it to this repo as the secret `RESEND_API_KEY`.
4. Re-run **Deploy API**.

Codes come from `"Theatre Lighting Design & Paperwork Lab" <signin@light.mytheatrelabs.com>` (the domain verified in Resend is `light.mytheatrelabs.com`); change `EMAIL_FROM` in `api/wrangler.toml` if you want a different sender. Until the key is set, the email option stays hidden and Google sign-in still works.

## Settings in `api/wrangler.toml`

| Setting | Meaning |
|---|---|
| `ADMIN_EMAILS` | Comma-separated teacher emails that can approve, edit and delete venues. |
| `ALLOWED_EMAIL_DOMAINS` | Optional, e.g. `myschool.org`, to only allow school addresses. Teachers in `ADMIN_EMAILS` are always allowed. |
| `ALLOWED_ORIGINS` | Sites allowed to call the API. |
| `EMAIL_FROM` | Sender for sign-in codes. |

Pushing a change to anything in `api/` redeploys automatically.

## Running the API locally

```sh
cd api
npm install
npx wrangler d1 migrations apply lightlab --local
printf 'ALLOWED_ORIGINS=http://127.0.0.1:8080\nDEV_SHOW_CODE=1\nADMIN_EMAILS=you@example.org\n' > .dev.vars
npx wrangler dev
```

Serve the site with `python3 -m http.server 8080`. In the browser console run `localStorage.setItem('lpw.api','http://127.0.0.1:8787')` and reload. With `DEV_SHOW_CODE=1`, sign-in codes are shown on screen instead of emailed. Never set it in production.


**Landing page:** mytheatrelabs.com (`hub/`) lists all five labs, a signed-in person's recent projects from every lab (`GET /recent`), their classes and assignments, and lets teachers make assignments for any lab and grade them. `hub/build.py` takes Light Lab's styles, sign-in dialog and footer. Labs accept `?open=<show id>`, `?new=1` and `?tab=class` links from it.

**Printing from the landing page:** the landing page loads each lab in a hidden frame with `?printer`. The lab's print service (the `print service` section, copied into every lab by its build) takes a show posted from mytheatrelabs.com, builds the paperwork listed in that lab's `PRINT_DOCS` without saving anything, and posts the pages back. The landing page puts each document in its own shadow root with its own named `@page`, so one printout keeps each document's page direction.

## The move from mchstheatre.com (December 2026)

The labs moved from `*.mchstheatre.com` to `mytheatrelabs.com`. Each lab's Worker answers at both addresses
(`main = "../shared/mover.js"`): the new address serves the site, the old one moves people. Pages on the old address
check the browser for saved work; with none they go straight to the same page at the new address, and with some they
offer one click that copies it (local storage and saved PDFs) to the new address first. Everything else on the old
address is a permanent redirect, so printed QR codes and labels keep working. **Keep mchstheatre.com registered.**

The API answers at `api.mytheatrelabs.com` and still at `lightlab-api.mchstheatre.com`.
Sign-in emails still come from `signin@lightlab.mchstheatre.com` until a `mytheatrelabs.com` sender is verified in Resend.
