# Nikhil Sahu — Software Developer Portfolio

A responsive Next.js portfolio for Nikhil Sahu, an ECE student at NIT Agartala. It presents the SDE résumé as the primary professional source, verified NIC internship details, selected project case studies, and live GitHub data when reachable.

## Run locally

Requirements: Node.js 20.9 or newer and npm.

```bash
npm install
Copy-Item .env.example .env.local
npm run dev
```

Open `http://localhost:3000`. For a production build:

```bash
npm run lint
npm run typecheck
npm run build
npm start
```

## Configuration

Set `NEXT_PUBLIC_SITE_URL` to the canonical production URL for metadata and the sitemap. The GitHub REST API works without a token at its lower public rate limit. Set `GITHUB_TOKEN` to a read-only personal access token for a higher limit, especially if all repository READMEs and language summaries should be enriched. Tokens are used only in server-side requests and are never sent to the browser.

The contact endpoint validates and sanitizes submissions, includes a hidden honeypot, and applies a small in-memory per-process rate limit. Configure `RESEND_API_KEY`, `CONTACT_TO_EMAIL`, and `CONTACT_FROM_EMAIL` with a verified Resend sending domain to enable email. With no credentials configured, the endpoint returns an explicit unavailable response; the page keeps a direct `mailto:` link visible. For multi-instance deployments, replace the in-memory contact rate limiter with a shared store such as Redis or a managed KV service.

## Pages and data

- `/` — recruiter-focused portfolio, résumé preview, NIC certificate, achievements, education, contact form, and GitHub activity summary.
- `/projects` — searchable, filterable and sortable public repository archive with fork labels, topics, language, stars, forks, homepage links and README links.
- `/projects/[slug]` — four curated project case studies. NIC content is identified as an internship team project and uses a conceptual workflow in place of internal screenshots.
- `/api/repos` — paginated GitHub repository data with hourly cache and résumé-based fallback projects.
- `/api/contact` — validated Resend contact endpoint.

All personal content and curated project details live in `data/portfolio.ts`. Repository descriptions, topics, statistics, README excerpts, and languages come from GitHub; the archive does not invent repository screenshots or claim generated descriptions are repository facts. When GitHub cannot be reached, the project archive falls back to projects supported by the supplied résumé and provides a direct GitHub link. Contribution calendar data is omitted because no authenticated GraphQL access is configured.

The hero visual uses CSS perspective and layering around the original uploaded portrait. Project diagrams are labeled as conceptual; no application screenshots were supplied or represented as actual product captures. Animations are CSS-only, so the primary content remains available without WebGL. Reduced-motion preferences are honored.

## Public assets

- `public/images/nikhil-sahu.jpg` — original uploaded portrait, re-encoded at high JPEG quality to reduce transfer size; no facial edits.
- `public/resume/Nikhil-Sahu-SDE-Resume.pdf` — primary SDE résumé.
- `public/resume/Nikhil-Sahu-Analyst-Resume.pdf` — secondary analyst résumé.
- `public/certificates/Nikhil-Sahu-NIC-Certificate.pdf` — original NIC certificate.

## Deploy to Vercel

Import this repository into Vercel, use the default Next.js preset, and set `NEXT_PUBLIC_SITE_URL`. Add the optional GitHub and Resend variables in Vercel project settings if those integrations are needed. Deploy the generated Next.js application; no client-side secrets belong in `NEXT_PUBLIC_*` variables.
