# RKS Global Logistics (www.rks-global.com)

Production build of the approved round 3 design. 16 pages: home, about, services, 11 service pages, network, contact, plus a 404 page.
Plain HTML and CSS, responsive (phone, tablet, desktop), fonts self-hosted, no outside scripts or trackers.

## Deploy on Vercel

This is a plain static site: HTML, CSS, a little JavaScript, fonts and images. There is no build step and no `package.json`.

**Option A, Git (recommended)**
1. Put the contents of this folder at the root of a new Git repository and push it.
2. In Vercel: Add New > Project > import that repository.
3. Framework preset: **Other**. Build command: leave empty. Output directory: leave empty (the root). Install command: leave empty.
4. Deploy, then add the domain under Project > Settings > Domains (www.rks-global.com and the bare domain, with one redirecting to the other).

**Option B, Vercel CLI**
```
cd rks-global
npx vercel          # preview deploy
npx vercel --prod   # production
```

`vercel.json` already sets: trailing-slash URLs (/services/sea-freight/), long caching for fonts, one-week caching for images and the versioned CSS, and basic security headers.
It also redirects the old `/networking` page to `/network/`. The old `/services/<name>` addresses still work, because the service pages keep the same names.

`.vercelignore` keeps this README out of the deployment.

Check the preview deployment on a real phone and desktop before pointing the domain at it.

## Settings you may want to change

All in **`assets/js/config.js`**:

- `customerPortal`: https://rks.shippingdesk.in (the Customer portal button in the header, footer, quote band and contact page).
- `enquiryEmail`: where enquiries go while no form service is connected.
- `formEndpoint`: empty for now (see Contact form below).

Every portal link reads `config.js` when the page loads. The same address is also written into the HTML as a fallback for visitors with JavaScript turned off, so when a portal address changes for good, also do a find and replace of the old address across the `.html` files.

**Phone, email and address** are written into the pages themselves:
- Phone: +91 86559 44515
- Email: pricing@rks-global.com
- Office: Office 1009, 10th Floor, Crescent Business Square, Kherani Road, Saki Naka, Mumbai 400076

To change one, find and replace it across all `.html` files (`+91 86559 44515`, `pricing@rks-global.com`, `rks.shippingdesk.in`, `400076`). The home page also carries them in its structured data (the `application/ld+json` block in `index.html`).

## Contact form

There is no backend. With `formEndpoint` empty, pressing Send opens the visitor's own email app with the enquiry filled in, addressed to `enquiryEmail`. Nothing is lost, but some visitors on office computers have no email app set up.

To receive enquiries directly, pick one of these and paste its URL into `formEndpoint`:
- A form service such as Formspree, Web3Forms or Basin (free tiers exist; create the form there, copy its POST URL).
- Your own Vercel function at `/api/enquiry` that sends an email (for example through Resend), then set `formEndpoint` to `/api/enquiry`.

The form posts multipart form data (all fields plus `_subject` and `page`). Any 2xx response shows the thank-you message. It has a hidden spam trap field called `website`.

## Files

```
index.html, about/, services/, ...   pages (each page is <name>/index.html)
404.html                             not-found page (Vercel serves it automatically)
assets/css/site.css                  all styles
assets/js/config.js                  settings (above)
assets/js/site.js                    mobile menu, portal links, forms
assets/fonts/                        self-hosted fonts (open font licence, free for commercial use)
assets/img/                          logo, icons, social sharing image
favicon.ico, apple-touch-icon.png, site.webmanifest
sitemap.xml, robots.txt
vercel.json
```

After launch, submit `https://www.rks-global.com/sitemap.xml` in Google Search Console.

## Open points before launch

- The customer portal at rks.shippingdesk.in is not live yet. The buttons already point there.
- Pincode: the site uses 400076. The Kinetic Line site uses 400072 for the same office. Confirm which is right.
- Email: the site uses pricing@rks-global.com. The old site showed kam@kintlog.com.
- Claims to confirm before launch: 25+ years, 50+ countries, 200+ partners, 5,000+ shipments, and the port, CFS and fleet details on the service pages.
- Logo: the logo file was captured from the old site at screen size, so it is slightly soft. Swap in the original logo file (SVG or a large PNG) at `assets/img/logo.png` when it is available, keeping the same name.

## How it was checked

- All HTML validated (html-validate, recommended rules): no errors.
- Every internal link, image, font and stylesheet reference resolves.
- Mobile menu (open, close, Escape key), portal links and the contact form (both email and form-service modes, spam trap) tested in a scripted browser environment.
- Every page rendered at 1440, 1024, 768 and 390 pixels wide with no content spilling past the screen edge.
- There was no full desktop browser available for this build, so open the Vercel preview on a phone and a laptop once before going live.
