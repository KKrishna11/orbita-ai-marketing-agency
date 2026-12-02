# Orbita: AI Marketing Agency (HTML, CSS, JS)

## Quick start (step by step)

1. **Install Node.js** (version 18 or newer). Download the LTS version from https://nodejs.org and run the installer. Check it worked: open a terminal (Command Prompt or PowerShell on Windows, Terminal on Mac) and run `node -v`. It should print v18 or higher.
2. **Unzip** `orbita-ai-marketing-agency-v1-4.zip`. You get a folder called `orbita`.
3. **Open a terminal in that folder.**
   - Windows: open the `orbita` folder in File Explorer, click the address bar, type `cmd`, press Enter.
   - Mac/Linux: `cd path/to/orbita`
4. **Start the server:**
   ```
   node server.js
   ```
   You should see: `Orbita running on http://localhost:8787`. There is nothing to install with npm.
5. **Open http://localhost:8787** in your browser.
6. Click "Try a demo customer" to see everything, or sign up as a new customer. Open `http://localhost:8787/#/free-audit` for the SEO audit without login.
7. **Stop the server** with Ctrl+C in the terminal.

If port 8787 is busy, use another one:
- Mac/Linux: `PORT=3000 node server.js`
- Windows PowerShell: `$env:PORT=3000; node server.js`

### Optional: PageSpeed Insights API key (fixes "quota exceeded" in the Speed tab)
The audit works without a key, but Google's shared free quota is often used up. A free personal key fixes that.
1. Go to https://console.cloud.google.com and sign in with a Google account.
2. Click the project picker at the top, then **New project**. Name it (for example "orbita") and click **Create**. Make sure it is selected.
3. Open https://console.cloud.google.com/apis/library/pagespeedonline.googleapis.com and click **Enable** (the "PageSpeed Insights API").
4. Go to **APIs & Services > Credentials** (https://console.cloud.google.com/apis/credentials). Click **Create credentials > API key**. Copy the key.
5. Click **Edit API key** (or the key name). Under **API restrictions** choose **Restrict key**, tick only **PageSpeed Insights API**, and Save. (Do not add website restrictions, the calls come from your own computer.)
6. In the `orbita` folder, copy `.env.example` to a new file named `.env`:
   - Mac/Linux: `cp .env.example .env`
   - Windows: `copy .env.example .env`
7. Open `.env` in a text editor and paste the key: `PSI_KEY=your_key_here` (no quotes, no spaces). Save.
8. Restart the server (`node server.js`). `server.js` reads `.env` on start. Never share or upload `.env`.

### Optional: live Google ranking and port
Put `SERPAPI_KEY=...` and `PORT=3000` in the same `.env` file. You can also set them in the terminal instead, for example `PSI_KEY=your_key node server.js` (Mac/Linux) or `$env:PSI_KEY="your_key"; node server.js` (Windows PowerShell). Terminal values win over `.env`.

### No Node? 
Open `index.html` by double clicking. The audit then uses public CORS proxies. It works for most sites but is slower and can be blocked.

---

Multi-customer marketing platform. Plain HTML, CSS and JavaScript. No build step.

## Run
- **Best:** `node server.js` then open http://localhost:8787 (Node 18+, no packages to install).
  The server fetches pages for the SEO audit, so sites that block browsers still work.
- **No Node:** open `index.html` directly. The audit then uses free public proxies (r.jina.ai, api.cors.lol, allorigins, codetabs). It works for most sites but can be slower or blocked.
- Optional keys: `PSI_KEY=... node server.js` (Google PageSpeed quota), `SERPAPI_KEY=... node server.js` (live Google ranking).

## Customer flow
Sign up -> A. Business type (13 types) -> B. Business details and social handles (Instagram, website, Facebook, LinkedIn, TikTok, YouTube, X) -> C. Goals and plans (SEO selected by default, monthly or yearly) -> D. Connect accounts (ad account ID, Meta Pixel ID with "where to find it" help and a per business-type checklist, WhatsApp, RCS, SMS) -> E. Review and pay (simulated) -> Dashboard.
Each customer has their own data (stored in the browser's localStorage). "Try a demo customer" on the login page opens a ready account with all plans.

## Plans and prices (edit in `js/data.js`)
| | Plan | $/month |
|---|---|---|
| A | SEO, GEO and AEO suite (default) | 10 |
| B | Lead ads (Meta + Google) | 20 |
| C | WhatsApp, RCS and SMS broadcast | 25 (price was not given, assumed) |
| D | Ads manager | 30 |
| E | AI video maker | 30 |
| F | AI image maker | 40 |
| G | Kiosk management | 40 |
Customer support is included. 5% off when 3 or more plans are selected. Yearly billing is 15% off on top.

## What is real and what is UI only
**Real logic**
- SEO, GEO and AEO audit (`js/seo-engine.js`): crawls up to 50 pages and checks title, meta description, H1, heading order, canonical, viewport, language, Open Graph, Twitter card, favicon, noindex, content length, image alt tags (missing and empty), image size attributes, formats and real file weights, lazy loading, https, mixed content, robots.txt, sitemap.xml, llms.txt, Google tag (GA4/GTM/Ads), Meta Pixel, TikTok, LinkedIn, Hotjar/Clarity, Search Console tag, Google PageSpeed (LCP, TBT, CLS and more), DNS (A, AAAA, NS, MX, TXT, SPF, DMARC, CAA via Google DNS-over-HTTPS), JSON-LD schema, sameAs, AI crawler rules, FAQ schema, question headings and short answers (AEO), keyword density and placement. Every issue has a "how to fix" and the affected URLs. Export CSV or JSON, print the report.
- Image compressor (in-browser, WebP or JPEG).
- Kiosk management: device name, device ID, account ID, PIN lock and unlock, 3-wrong-PIN lockout, lock all, daily lock schedule, activity log.
- Template approval flow, segments (live match counts), campaigns with failed-message retry on RCS or SMS, pricing calculator, ads spend and ROAS maths, UTM builder.

**UI only / simulated (as requested)**
- Ads manager data is demo data you can clear. Video maker and image maker show placeholder results. Customer support chat is a keyword bot. Payment is simulated.
- WhatsApp template review and message delivery are simulated. To make them live, connect a WhatsApp BSP (for example Interakt) and an RCS provider API in `js/modules.js`.
- Google ranking needs a SERP data provider (SerpAPI key). Without it, the app shows keyword placement only.

## Files
`index.html`, `css/style.css`, `js/data.js` (plans, prices), `js/core.js` (router, store), `js/pages.js` (landing, auth, onboarding, billing), `js/seo-engine.js`, `js/seo-ui.js`, `js/modules.js`, `server.js`.
Free audit page without login: `#/free-audit`.
