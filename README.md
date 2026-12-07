# DODO PROD QR experience

A single-screen business card for [qr.dodo-prod.com](https://qr.dodo-prod.com). It uses Next.js App Router, TypeScript, Tailwind CSS, local fonts, and a static vCard. Visitors can go directly to the portfolio, contact the studio, save its details, and share the page.

## Run locally

Use Node.js 22.13 or newer and npm.

```sh
npm install
npm run dev
```

Open [localhost:3000](http://localhost:3000).

```sh
npm run lint
npm run typecheck
npm run build
npm start
```

To test the production build, install the Chromium browser once, then run the suite. Playwright serves the production build on port 3100.

```sh
npx playwright install chromium
npm test
```

For WebKit coverage, run `npx playwright install webkit` and set `TEST_WEBKIT=1` before `npm test`. Set `CAPTURE_PREVIEWS=1` to refresh both Chromium screenshots in `previews/`.

## Edit branding and contact details

Update [config/brand.json](config/brand.json) for the copy, theme, links, phone, email, and production URL. The contact download is generated from the same information.

- Add a logo under `public/media/` and set `logoPath` to its URL path. A null value uses the typographic wordmark.
- Add a short H.264 MP4 under `public/media/` and set `media.videoPath`. Set `media.posterPath` to its WebP or JPEG still. Export the clip without audio at about 720p, ideally under 2 MB, with the MP4 metadata at the start for fast playback. The poster stays available when playback is blocked or the visitor requests reduced motion.
- Set `media.socialImagePath` to the path of a new 1200 × 630 share image when updating the social artwork.
- Update both `phone` (international format without spaces) and `phoneDisplay` if the phone number changes.
- The symbol and colors of the favicon can be edited in [app/icon.svg](app/icon.svg).

The default film uses CSS motion on original generated artwork. Built-in ImageGen produced [the poster](public/media/studio-loop.webp) and its derivatives from a prompt for a wide, cinematic, folded black-chrome ribbon with chartreuse reflections, analog grain, and dark negative space for the interface.

<details>
<summary>ImageGen prompt</summary>

Create a wide 3:2 landscape cinematic image for the motion panel of a premium creative production studio website. A single huge, tactile, folded loop of black chrome ribbon, sculptural and asymmetrical with an open center, cut by vivid luminous acid-chartreuse (#D0FA50) reflections. Make the upper right side in bright sharply focused light and the rest sculpted by low-key black shadows. The loop occupies the middle/right of the wide frame and extends from near the top to near the bottom, with clear negative space at the left and bottom-left for interface overlay. A rich near-black charcoal studio backdrop, fine analog film grain, faint wisps of lit smoke and tiny suspended dust, analog macro photography, sharply defined fluted edges and fluid reflections. Minimal, art-directed editorial fashion film still. The object should feel photographic and industrial, like solid polished liquid metal. The extreme highlights should be saturated lime and white. Keep bottom edge mostly black. No text, lettering, logos, interface marks, borders or watermarks.

</details>

## Generate and print the QR

```sh
npm run generate:qr
npm run test:qr
```

Run both commands after changing `qrDestination`. The generator writes direct, high-error-correction QR artwork with a four-module quiet zone.

For printing on paper, use [DODO-PROD-QR-PRINT.png](DODO-PROD-QR-PRINT.png) in the project root. Keep the white border intact and scan a proof once the production URL is live.

| File | Use |
| --- | --- |
| [dodo-qr.svg](public/qr/dodo-qr.svg) | Black vector code on a transparent background. Place on a plain white field. |
| [dodo-qr-white.svg](public/qr/dodo-qr-white.svg) | Black vector code with white background and quiet zone built in. |
| [dodo-qr-2048.png](public/qr/dodo-qr-2048.png) | 2048 × 2048 black-on-white raster. |
| [dodo-qr-branded.svg](public/qr/dodo-qr-branded.svg) | Vector print design with DODO PROD branding outside the scanning area. |
| [dodo-business-card.svg](public/qr/dodo-business-card.svg) | Single-sided, 85 × 55 mm business card with an inset panel and a 28 mm QR. |

Print the card at 100% on white stock. The white edge is part of the design, so the dark panel requires no bleed. If your printer converts the SVG, keep its vector geometry and outline the text. Scan a physical proof and open the live page before ordering a print run.

## Deploy on Vercel

1. Create an empty GitHub repository. Initialize Git in this folder, commit the files, and push the project to the new repository.

   ```sh
   git init -b main
   git add .
   git commit -m "Build DODO PROD QR experience"
   git remote add origin https://github.com/YOUR-ACCOUNT/YOUR-REPOSITORY.git
   git push -u origin main
   ```

2. In Vercel, choose **Add New → Project**, import the GitHub repository, and select **Next.js** as the framework. Use the repository root and the default Next.js install and build configuration. Choose a Node.js version supported by the project, such as 22.x or 24.x. Deploy from the Vercel dashboard.
3. In that project’s **Settings → Domains**, add `qr.dodo-prod.com`. In the existing DNS zone for `dodo-prod.com`, create a **CNAME** named `qr` using the **exact target shown for this project in Vercel**. Change only the QR subdomain record. [Vercel custom domain guide](https://vercel.com/docs/domains/working-with-domains/add-a-domain)
4. Wait for Vercel to confirm the DNS and certificate. Open [qr.dodo-prod.com](https://qr.dodo-prod.com) over HTTPS, scan a proof, and check the portfolio link, contact actions, vCard import and sharing on an iPhone and Android device.

### Optional analytics

Enable **Web Analytics** in the Vercel project, set `NEXT_PUBLIC_VERCEL_ANALYTICS=1` for the intended environment, and redeploy. Page views are automatic. The seven custom events cover Explore work, Instagram, YouTube, Phone, Email, Save contact, and Share. The app sends event names without custom properties and removes query strings and hashes from tracked page URLs. Vercel custom events require Pro or Enterprise. Analytics defaults to off. [Setup](https://vercel.com/docs/analytics/quickstart) · [Custom events](https://vercel.com/docs/analytics/custom-events)

## Project files

| Folder | Contents |
| --- | --- |
| `app/` | App Router page, styles, metadata, favicon, and static vCard route |
| `components/` | Motion panel, share UI, brand icons, and optional analytics |
| `config/` | Central brand, media, destination, and contact configuration |
| `assets/fonts/` | Local font files and licenses |
| `public/media/` | Optimized poster and social preview |
| `public/qr/` | Generated QR artwork and business card |
| `scripts/`, `tests/` | QR generator, independent decoder checks, and Playwright suite |
| `previews/` | [Mobile](previews/mobile.png) and [desktop](previews/desktop.png) screenshots |

## Verification

The production build passed lint and TypeScript checks. Chromium and WebKit each passed 17 Playwright checks. All eight portrait and desktop sizes fit within one viewport, and the short landscape layout remained scrollable. All six QR-bearing files independently decoded to `https://qr.dodo-prod.com`.

Local Lighthouse 13.7 scores for performance, accessibility, best practices, and SEO were **99 / 100 / 100 / 100** on mobile and **100 / 100 / 100 / 100** on desktop.
