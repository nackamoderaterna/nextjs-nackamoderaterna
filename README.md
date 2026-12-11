# Nackamoderaterna

The website for Nackamoderaterna, built with Next.js 16 (App Router), Sanity as the CMS, Resend for contact form email, and hosted on Vercel Pro.

Editors work in the Sanity Studio, which Sanity hosts. The website has no `/studio` route. The Studio's schemas and configuration live in this repo, so the site and the Studio are deployed from the same code.

## Getting started

```bash
npm install
cp .env.example .env.local   # then fill in the values
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). For local development you need at least `NEXT_PUBLIC_SANITY_PROJECT_ID` and `NEXT_PUBLIC_SANITY_DATASET`.

On Windows PowerShell, if `npm` or `npx` is blocked by the execution policy, use `npm.cmd` and `npx.cmd`.

## Environment variables

Every variable is listed in `.env.example`. Set the same ones in Vercel → Settings → Environment Variables.

| Variable | What it's for | Exposed to browser | Vercel environments |
| --- | --- | --- | --- |
| `NEXT_PUBLIC_SANITY_PROJECT_ID` | Sanity project ID (`0vagy5jk`) | Yes | All |
| `NEXT_PUBLIC_SANITY_DATASET` | Sanity dataset (`production`) | Yes | All |
| `NEXT_PUBLIC_SITE_URL` | Canonical site URL without a trailing slash, used for canonical links, the sitemap and structured data | Yes | All |
| `NEXT_PUBLIC_SANITY_STUDIO_URL` | Optional, development only: the hosted Studio's URL. Turns on visual-editing overlays | Yes | None |
| `SANITY_API_READ_TOKEN` | Sanity token with the Viewer role. The site needs it to read the protected part of password-protected news, which the public API hides; without it those articles never unlock. Create it in sanity.io/manage → API → Tokens | No | All |
| `NEWS_ACCESS_SECRET` | Signs the access cookies for password-protected news; at least 32 characters. Generate with `openssl rand -base64 32`. Changing it signs everyone out of protected articles | No | All |
| `SANITY_REVALIDATE_SECRET` | Shared secret for the Sanity webhook that calls `/api/revalidate` | No | Production, Preview |
| `RESEND_API_KEY` | Resend API key for the contact form | No | Production, Preview |
| `RESEND_FROM_EMAIL` | Sender address, on a domain verified in Resend | No | Production, Preview |
| `RESEND_DOMAIN` | Optional: verified Resend domain, used as `noreply@<domain>` when `RESEND_FROM_EMAIL` is not set | No | Production, Preview |
| `CONTACT_EMAIL` | Where contact form submissions are sent | No | Production, Preview |

Never prefix a secret with `NEXT_PUBLIC_`: those values are built into the browser bundle.

The Sanity client (`src/lib/sanity/client.ts`) is server-only and carries the read token. Code that needs Sanity data in the browser must get it through a server action or a route handler, never by importing the client.

## Content and the Studio

- Schemas: `sanity/schemas/`. Studio configuration: `sanity.config.ts` and `sanity.cli.ts`.
- Run the Studio locally: `npm run studio`, or `npm run studio:devdata` against the `development` dataset (log in first with `npx sanity login`). `npm run dev:devdata` runs the site against `development` too, which is the place to try content changes without touching production.
- Deploy the Studio: `npx sanity deploy` from the repo root. Deploy the website first when a schema change depends on new site code.
- After any schema change or query change, regenerate types with `npm run typegen` and commit `schema.json` and `sanity.types.ts`. Queries built at runtime (such as the one in `PoliticalIssuesBlock`) are skipped with a warning.
- The icons editors can pick for political areas and other content come from one list, `src/lib/icons/cmsIcons.ts`, shared by the site and the Studio. To offer a new icon, add it there.

## Password-protected news

Editors can put part of a news article, or all of it, behind a password. In the Studio, open the article's **Åtkomst** group, tick **Lösenordsskyddad** and click **Lägg till skyddat innehåll**. That opens the article's protected content, with its own text, documents and **Lösenord** (at least 6 characters). Publishing the article also publishes the protected content. Share the password, and the link (**Kopiera länk** in the article's action menu, next to Publicera), with the people who should read it. The link uses `https://nackamoderaterna.se`; set `SANITY_STUDIO_SITE_URL` to change it.

- Title, date, badges, political areas, excerpt, main image, the article's normal text and its normal attachments stay public. The protected text, its images and its documents are shown after the public text, and only once the right password is entered.
- Unlocking lasts 30 days in that browser. Changing the password locks everyone out until they enter the new one.
- Protected articles are for sharing by link only: they are `noindex` and left out of the sitemap, every news list (news page, news blocks, related and read-more lists, area, category, issue and politician pages) and site search. The filter is `isListed` in `src/lib/queries/fragments.ts`; use it in any new news list. An article in a series still lists itself in its own series sidebar.

### How the protected part stays secret

The dataset is public (private datasets need a paid Sanity plan). The protected part is therefore a separate document, `protectedNewsContent`, whose ID is always `protected.<news ID>`. Sanity never returns a document with a dot in its ID without a token, so neither the protected text nor the password can be read through the public API. The site reads it with `SANITY_API_READ_TOKEN`. The Studio hides the type from lists and the create menu and removes its Duplicate action, since a copy would get a public ID.

**Known limit:** uploaded files and images are not documents with IDs we control. In a public dataset anyone can list every asset (`*[_type == "sanity.fileAsset"]`) and download it from Sanity's CDN, including the protected PDFs and images. The website never shows those URLs (it serves protected files through `/api/nyheter/[slug]/media/[assetId]`, which checks the access cookie), but someone querying the API directly can find them. Making the dataset private, a paid feature, closes this.

The code: `src/lib/news-access.ts` (signed access cookies), `src/app/(app)/nyheter/[slug]/actions.ts` (server actions that check the password and return the protected content), `src/app/api/nyheter/[slug]/media/[assetId]/route.ts` (serves protected images and documents to visitors with access) and `src/lib/components/news/ProtectedArticle.tsx` (the password form). In the Studio: `sanity/schemas/documents/protectedNewsContent.ts`, `sanity/schemas/components/ProtectedContentInput.tsx` and the publish action in `sanity/sanity.documentActions.ts`.

## Images

Sanity images go through `SanityImage` (`src/lib/components/shared/SanityImage.tsx`), which builds the base URL (crop, hotspot, aspect ratio, format), and the site-wide `next/image` loader in `src/lib/sanity/imageLoader.ts`, which sets the width for each srcset entry. Sanity's CDN does the resizing, so Vercel's image optimisation isn't used.

- Any image that isn't on `cdn.sanity.io` needs `unoptimized` (the YouTube thumbnails in `LiteVideoEmbed` do this).
- Use `preload` only on the one LCP image of a page, such as the hero or article image.

## Caching and revalidation

All reads from Sanity go through `sanityFetch` in `src/lib/sanity/fetch.ts`. Each call is cached by Next.js and tagged with the kinds of content it shows. Cached data expires after 24 hours (a few reads use 1 hour). When content changes, a Sanity webhook calls `/api/revalidate`, which clears the matching tags so the change appears within seconds.

| Document type | Cache tag cleared |
| --- | --- |
| `navigationHeader`, `navigationFooter`, `globalSettings` | `layout` |
| `page` | `pages` |
| `news` | `news` |
| `politician` | `politicians` |
| `event` | `events` |
| `politicalArea`, `geographicalArea`, `politicalIssue` | `politics` |
| `listingPage` | `listing-pages` |

The mapping lives in `tagsForPayload` in `src/app/api/revalidate/route.ts`. When you add a document type or a new fetch, give the fetch the tag that the webhook clears for that type.

### Setting up the webhook

1. Generate a secret (e.g. `openssl rand -hex 24`) and set it as `SANITY_REVALIDATE_SECRET` in Vercel and in `.env.local`.
2. In [sanity.io/manage](https://sanity.io/manage) → the project → **API** → **Webhooks** → **Create webhook**:
   - **URL:** `https://nackamoderaterna.se/api/revalidate`
   - **Trigger on:** Create, Update, Delete
   - **Filter:** leave empty
   - **Projection:** `{_type, _id, "slug": slug.current, key}`
   - **HTTP method:** POST
   - **Secret:** the same value as `SANITY_REVALIDATE_SECRET`
3. Save and enable it.

To test the endpoint, run `npm run test:revalidate` (local dev server) or `npm run test:revalidate -- https://nackamoderaterna.se`. It reads the secret from `.env.local`. For a webhook to reach a local machine, use a tunnel such as ngrok.

## Contact form email

The contact form (`/kontakt` and the contact block) sends email through [Resend](https://resend.com) from `src/app/api/contact/route.ts`.

1. Create an API key in Resend with sending access, and set `RESEND_API_KEY`.
2. Verify the sending domain in Resend (SPF and DKIM records at the domain registrar).
3. Set `RESEND_FROM_EMAIL` to an address on that domain, as `noreply@nackamoderaterna.se` or `"Name <noreply@nackamoderaterna.se>"`. For testing, Resend's `onboarding@resend.dev` works without a verified domain.
4. Set `CONTACT_EMAIL` to the address that should receive submissions.

Form fields are validated with the same rules on the client and the server (`src/lib/validation/contact.ts`): name up to 100 characters, email up to 254, phone up to 30 and message 10–5,000. All values are HTML-escaped in the email. A hidden honeypot field (`website`) catches simple bots: when it is filled in, the server answers as if it sent the message but doesn't.

The form is rate-limited to 5 submissions per IP address per 15 minutes. That limit is kept in memory, so it doesn't hold across Vercel's serverless instances; real rate limiting needs a Vercel Firewall rule for `POST /api/contact`.

## Deployment

The site is deployed on Vercel. Pushes to `main` deploy production; pull requests get preview deployments.

Pull requests and pushes to `main` run lint and a type check in GitHub Actions (`.github/workflows/ci.yml`). A red check should block merging; Vercel previews cover the build.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run dev:devdata` | Start the development server against the `development` dataset |
| `npm run studio` | Start the Studio locally (production dataset) |
| `npm run studio:devdata` | Start the Studio locally against the `development` dataset |
| `npm run build` | Production build |
| `npm run lint` | ESLint |
| `npm run typegen` | Extract the Sanity schema and regenerate `sanity.types.ts` |
| `npm run test:revalidate` | Send a signed test payload to `/api/revalidate` |
