# Orbita: AI Marketing Agency (HTML, CSS, JS)

If port 8787 is busy, use another one:
Mac/Linux: PORT=3000 node server.js Windows Powershell: $env:PORT=3000; node server.js

### Optional: PageSpeed Insights API key (fixes "quota exceeded" in the Speed tab)
The audit works without a key, but Google's shared free quota is often used up. A free personal key fixes that.
Go to https://console.cloud.google.com and sign in with a Google account.
1 Click the project picker at the top, then **New project**. NAME WHATERVER YOU WANT and click Create. 

2. Open https://console.cloud.google.com/apis/library/pagespeedonline.googleapis.com and click 
Enable (the "PageSpeed Insights API").

3. Go to APIs & Services > Credentials (https://console.cloud.google.com/apis/credentials). Click Create credentials > API key. Copy the API key AND ENTER INTO THE ENV


5. Click **Edit API key** (or the key name). Under **API restrictions** choose **Restrict key**, tick only **PageSpeed Insights API**, and Save. (Do not add website restrictions, the calls come from your own computer.)  GOOGLE COMMAND


Save.

Restart the server 



Multi-customer marketing platform. Plain HTML, CSS and JavaScript. No build step.



## Customer flow
Sign up -> A. Business type (13 types) -> B. Business details and social handles (Instagram, website, Facebook, LinkedIn, TikTok, YouTube, X) -> C. Goals and plans (SEO selected by default, monthly or yearly) -> D. Connect accounts (ad account ID, Meta Pixel ID with "where to find it" help and a per business-type checklist, WhatsApp, RCS, SMS) -> E. Review and pay (simulated) -> Dashboard.
Each customer has their own data (stored in the browser's localStorage). "Try a demo customer" on the login page opens a ready account with all plans.

## Files
`index.html`, `css/style.css`, `js/data.js` (plans, prices), `js/core.js` (router, store), `js/pages.js` (landing, auth, onboarding, billing), `js/seo-engine.js`, `js/seo-ui.js`, `js/modules.js`, `server.js`.
Free audit page without login: `#/free-audit`.
