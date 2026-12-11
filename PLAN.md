# Nackamoderaterna: implementation plan and agent tasks

Dec 11, 2026 · @E

## Overview

This plan combines the password-protected news feature, the code review fixes and a second pass for SEO, page speed and dead code into 31 tasks in four phases. A coding agent can work through them in order, one task per commit. Phase 1 has to land before Phase 3, because the password feature depends on it. The steps that need Sanity or Vercel dashboard access are marked **\[Human\]** and collected at the end.

**Rules for the agent**

- Work on a feature branch (`feature/protected-news-and-cleanup`), never on `main`.
- One task per commit. Start the commit message with the task ID, e.g. `T10: render first page-builder blocks without fade-in`.
- Before each commit, run `npm run lint` and `npx tsc --noEmit` and fix what they report. Run `npm run build` at the end of each phase.
- Don't change Sanity dataset settings, Vercel settings or environment variables, and don't run `sanity deploy`. Those are **\[Human\]** steps.
- Don't commit secrets. New environment variables go in `.env.example` with empty values.
- If a task's “Done when” can't be met, or the code differs from what the task describes, stop and report instead of guessing.
- Site copy is in Swedish. Use the exact strings given in the tasks.
- Keep `README.md` true. If a task changes setup, environment variables, npm scripts, deployment or how editors use the Studio, update the README in the same commit. Tasks with a **README** line say what to change.
- Tick the task off in the tracker below when its commit is in.

## Context and decisions

The site is a Next.js 16 App Router app with pages statically generated and revalidated daily or by a Sanity webhook (`/api/revalidate`, tag-based). All Sanity fetches run on the server except one: `EventTabs` is a client component that calls `sanityClient.fetch` in the browser. T03 moves it to the server, because a private dataset and a server-only client both rule that out. (`EventCalendar.tsx` does the same, but nothing imports it; T03 deletes it.) Everything below has already been decided; tasks build on it.

**Repo facts**

- Hosting: Vercel Pro.
- Sanity project `0vagy5jk`, datasets `production` (live) and `dev` (unused). Both are public today and both become private in Phase 3.
- The Studio is hosted by Sanity and deployed from **this repo** with `npx sanity deploy` (`sanity.cli.ts`, `sanity.config.ts`, `sanity/schemas/`). Editors use it through the Sanity dashboard. The Next app has no `/studio` route and shouldn't get one.
- Generated types live in `sanity.types.ts` at the repo root, imported as `~/sanity.types`.
- The repository is private on GitHub (since 11 December 2026). An agent working in it needs access granted to the repo.
- `scripts/` holds one-off migrations that have already run against production. They're deleted in T06; only `test-revalidate.ts` stays.

**Decisions for password-protected news**

- Per-article password, set by a toggle on the news document. No global password.
- Title, date, type badge, political areas, excerpt and main image stay public. Body, body images and attached files require the password.
- Article pages stay static. The body loads client-side from a server action after the password or cookie is checked. Requiring JavaScript to unlock is accepted.
- The password is stored as plain text in Sanity, so editors can read and share it. This is acceptable only because the dataset becomes private.
- A successful unlock sets a signed httpOnly cookie per article, valid 30 days, tied to the current password. Changing the password locks everyone out again.
- Files and body images of protected articles are served through our own route that checks the cookie and streams from Sanity. No extra storage.
- Known, accepted limits: anyone with Studio access can copy a raw asset URL, and visitors can share the password.

## Task tracker

Tasks run in this order. A task lists the tasks it depends on; everything else within a phase can run in any order.

**Phase 1: Foundations**

- [ ] T01 Build image URLs without the Sanity client
- [ ] T02 Add a `sanityFetch` helper with typed cache tags
- [ ] T03 Move the event fetch into a server action and delete `EventCalendar` (needs T02)
- [ ] T04 Share GROQ projections as fragments
- [ ] T05 Fix `typegen` and remove the stale schema copy
- [ ] T06 Clean up the repo, dependencies, scripts and `/studio` leftovers
- [ ] T07 Delete dead code and share the site URL and icon list
- [ ] T08 Bring `README.md` up to date (needs T05, T06, T07)

**Phase 2: Security fix and quick wins**

- [ ] T09 Escape and validate contact form input
- [ ] T10 Show the first page-builder blocks without the fade-in
- [ ] T11 Load search only when it's used
- [ ] T12 Trim client components, the icon map and the second icon library (needs T07)
- [ ] T13 Add error pages, a skip link and root metadata
- [ ] T14 Fix the duplicate home page, icons and manifest
- [ ] T15 Render breadcrumbs on the server
- [ ] T16 Improve structured data, canonicals and share images (needs T07, T13, T15)
- [ ] T17 Load all Sanity images through one custom loader (needs T01)

**Phase 3: Password-protected news** (needs T01, T02, T03, T04, T05)

- [ ] T18 Add the protection fields to the news schema
- [ ] T19 Make the Sanity client server-only with a read token (needs T01, T03, T06)
- [ ] T20 Add the access-cookie helpers (needs T19)
- [ ] T21 Update queries, sitemap and metadata for protected articles (needs T04, T18)
- [ ] T22 Add the unlock and content server actions (needs T20, T21)
- [ ] T23 Add the protected media route (needs T20, T21)
- [ ] T24 Build the password gate on the article page (needs T22, T23)
- [ ] T25 Show attachments as locked in the sidebar (needs T24)
- [ ] T26 Mark protected articles in every list and in search (needs T21)

**Phase 4: Refactors and tooling** (after Phase 3 is merged)

- [ ] T27 Add `listingMetadata` and a `<JsonLd>` component
- [ ] T28 Replace `any` and casts with generated query types (needs T05)
- [ ] T29 Merge the two data tables into a generic `DataTable`
- [ ] T30 Add a lint and type-check GitHub Action
- [ ] T31 Merge `PageHeader` and `ContentHero` into one hero

## Phase 1: Foundations

These tasks change no visible behaviour. They remove the Sanity client from the browser, centralise fetching and query fields, fix type generation and bring the README up to date, so Phase 3 can be built cleanly.

### T01 Build image URLs without the Sanity client

Why: `src/lib/sanity/image.ts` calls `imageUrlBuilder(sanityClient)`. Client components (`SanityImage`, `SearchBar`) import it, which puts `next-sanity` in the browser bundle and would break T19.

- In `src/lib/sanity/image.ts`, create one module-level builder: `imageUrlBuilder({ projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID!, dataset: process.env.NEXT_PUBLIC_SANITY_DATASET! })`. Remove the `sanityClient` import. Apply the same to `buildOriginalImageUrl`.
- Keep the exported function signatures unchanged.
- Delete `src/lib/components/shared/SanityBackgroundImage.tsx`: nothing imports it.

Done when: `grep -r "sanity/client" src/lib/sanity/image.ts` finds nothing, images render as before, and the build passes.

### T02 Add a `sanityFetch` helper with typed cache tags

Why: 73 calls repeat `{ next: { revalidate: 86400, tags } }`, and some global-settings fetches have no tag, so Studio changes take up to 24 hours to appear.

- Create `src/lib/sanity/fetch.ts` exporting `type CacheTag = "pages" | "news" | "politicians" | "events" | "politics" | "listing-pages" | "layout"` (match the tags in `src/app/api/revalidate/route.ts`) and `sanityFetch<T>(query, params = {}, tags: CacheTag[] = [], revalidate = 86400)`.
- Replace every `sanityClient.fetch` in `src/app` and `src/lib` with `sanityFetch`, keeping each call's current tags and revalidate value. Skip the browser-side call in `EventTabs.tsx`, which T03 handles, and `EventCalendar.tsx`, which T03 deletes.
- Give every `globalSettings` read the `layout` tag: `getGlobalSeoDefaults()` in `src/lib/utils/seo.ts`, `src/app/(app)/not-found.tsx`, and `politik/kategori/[slug]/page.tsx`.
- In `getGlobalSeoDefaults()`, always build the share image with `buildImageUrl(image, { width: 1200, height: 630 })` instead of using `seo.image.asset->url` directly.

Done when: `grep -rn "sanityClient.fetch" src` finds only `fetch.ts` and the two event components, and every `globalSettings` query has the `layout` tag.

### T03 Move the event fetch into a server action and delete `EventCalendar`

Why: `src/lib/components/events/EventTabs.tsx` ("load more", line ~133) is a client component that imports `sanityClient` and queries Sanity from the browser. That keeps `next-sanity` in the bundle, will fail once the dataset is private (the browser has no token), and would break the build after T19 adds `server-only`. `src/lib/components/events/EventCalendar.tsx` (461 lines) does the same, but nothing imports it.

- Create `src/app/(app)/evenemang/actions.ts` (`"use server"`) with `getEventsPage({ tab, offset, limit })`. Move the GROQ string out of `EventTabs` unchanged into `src/lib/queries/events.ts`, and fetch with `sanityFetch(query, params, ["events"])`.
- Validate the arguments (`tab` is one of the known values, `offset` and `limit` are integers within sane bounds) before they reach GROQ params. Actions are public endpoints.
- In `EventTabs`, replace `sanityClient.fetch` with a call to the action and remove the `sanityClient` import. Keep loading, error and empty states as they are.
- Delete `EventCalendar.tsx` and `src/lib/components/ui/calendar.tsx` (only `EventCalendar` used it), and remove `react-day-picker` from `package.json`.
- Replace the `date-fns` `format` call in `politik/sakfragor/[slug]/page.tsx` with `formatDate` from `src/lib/utils/dateUtils.ts` (same output), then remove `date-fns` from `package.json`.
- Delete the event queries in `src/lib/queries/events.ts` that nothing uses after this (today: `upcomingEventsQuery`, `allEventsQuery`, `upcomingEventsPaginatedQuery`, `pastEventsPaginatedQuery`, `upcomingEventsPaginatedFilteredQuery`, `pastEventsPaginatedFilteredQuery`; check again after the move).

Done when: `grep -rn "sanity/client\|EventCalendar\|date-fns\|react-day-picker" src` finds nothing, "load more" on `/evenemang` shows the same events as before, and the browser's network panel shows no requests to `*.api.sanity.io` or `*.apicdn.sanity.io`.

### T04 Share GROQ projections as fragments

Why: the news list projection, the `effectiveDate` expression (11 copies) and the political-area projection (14 copies) are repeated across query files. T21 and T26 need to add `isProtected` to all of them.

- Create `src/lib/queries/fragments.ts` with at least `effectiveDate` (`"effectiveDate": coalesce(dateOverride, _createdAt)`), `politicalAreaRef` (`_id, name, slug, icon{ name }`) and `newsCardFields` (`_id, title, slug, excerpt, variant, mainImage{ ..., hotspot, crop }`, effective date, political areas, series).
- Interpolate them into the queries in `nyheter.ts`, `pages.ts`, `politik.ts`, `politicians.ts` and `search.ts`. Where a query returns fewer fields today, don't add fields it doesn't need, except through `newsCardFields` in news lists.

Done when: the GROQ output of every query returns the same data as before (spot-check the news list, a page with a NewsBlock and a political area page), and the strings above appear once each.

### T05 Fix `typegen` and remove the stale schema copy

Why: the `typegen` script runs in a sibling repo that's no longer used and copies to a path nobody imports.

- Change the script in `package.json` to `sanity schema extract && sanity typegen generate`, run from the repo root, writing `schema.json` and `sanity.types.ts` at the root.
- Delete `sanity/schema.json` (stale: it lacks `articleSeries`, `instagramUrl` and `documents`).
- Run the script and commit the regenerated `sanity.types.ts`.

Done when: `npm run typegen` works from a clean checkout, and `npx tsc --noEmit` passes with the new types.

### T06 Clean up the repo, dependencies, scripts and `/studio` leftovers

- Delete `sentiment_classification.py`, `main.md` and `.claude/settings.local.json`. Add `.claude/settings.local.json` to `.gitignore`. Check `usehooks.json` and the root `components.json`: delete `usehooks.json` if nothing references it; keep `components.json` (shadcn config).
- Delete the one-off migration scripts in `scripts/` (`clean-politician-names.ts`, `migrate-*.ts`, `migrate-political-areas.js`, `set-news-variant-default.ts`) and their `migrate:*` entries in `package.json`. They have already run, and they import `src/lib/sanity/client.ts`, which can't be imported outside Next after T19. Keep `scripts/test-revalidate.ts` (it doesn't import the client). Replace `scripts/README.md` with a short note on `test-revalidate.ts`; git history keeps the migrations.
- Replace `sanity/README.md` with three lines on deploying the Studio: `npx sanity deploy` from the repo root, after the site is deployed.
- Remove the unused packages `add`, `item`, `jsdom`, `@sanity/client` (never imported; `next-sanity` brings its own) and `autoprefixer` (Tailwind v4 doesn't need it; remove it from `postcss.config.mjs` too if it's there). Move `shadcn` and `@sanity/eslint-config-studio` to `devDependencies`.
- Remove `/studio/` from `disallow` in `src/app/robots.ts`, remove the `"/studio"` default for `studioUrl` in `src/lib/sanity/client.ts` (use `NEXT_PUBLIC_SANITY_STUDIO_URL` only), and remove `basePath: "/studio"` from `sanity.config.ts`.
- Remove `transpilePackages` from `next.config.ts` if the build passes without it.
- Add `!.env.example` to `.gitignore` and create `.env.example` listing every variable the code reads (`grep -rhoE "process.env.[A-Z_]+" src sanity *.ts | sort -u`), with empty values and a one-line comment each. Fix the README's environment variable list to match.

Done when: `npm ci && npm run build` passes, `git ls-files` shows none of the deleted files, and `grep -rln "sanity/client" scripts` finds nothing.

### T07 Delete dead code and share the site URL and icon list

Why: a scan for files and exports that nothing imports found about 900 lines of dead components and primitives. Two values are also copied by hand: the site URL fallback in 8 files, and the CMS icon list in two places that must be kept in sync (see the comment at the top of `src/lib/utils/iconUtils.ts`).

- Delete these files, after checking with `grep` that nothing imports them: `src/lib/components/navigation/Navigation.tsx`, `src/lib/components/politician/PoliticianHero.tsx`, `src/lib/components/shared/PageHero.tsx`, `src/lib/hooks/use-is-mobile.ts`, and the shadcn primitives `ui/card.tsx`, `ui/collapsible.tsx`, `ui/menubar.tsx`, `ui/navigation-menu.tsx`.
- `src/lib/components/politician/roleSidebar.tsx`: `RoleSidebar` is never rendered; only the `Role` type is used (by `src/lib/utils/mapPoliticianRoles.ts`). Move `Role` to `src/lib/types/` and delete the file.
- Delete the unused exports `newsListQuery` (`queries/nyheter.ts`), `navigationGeographicalAreasQuery`, `navigationPoliticalAreasQuery` and `NavigationAreaItem` (`queries/navigation.ts`), `cleanPoliticianName` (`lib/politicians.ts`), `formatDateRange` (`utils/dateUtils.ts`), `getDefaultOgImage` (`utils/seo.ts`), `NewsWithReferences` (`types/news.ts`) and `BlockAlignment` (`types/types.ts`). Run `npm run typegen` afterwards, since `sanity.types.ts` has types for removed queries.
- In `AnimateOnScroll.tsx`, remove the `delay` prop and the `delay-${delay}` class: Tailwind can't see classes built at runtime, so it never worked, and nothing passes `delay`.
- Remove the packages that only the deleted files used: `@radix-ui/react-collapsible`, `@radix-ui/react-navigation-menu`, and `@radix-ui/react-separator` (never imported). The UI primitives use both the `radix-ui` meta package and separate `@radix-ui/*` packages; switch the remaining `@radix-ui/*` imports in `src/lib/components/ui/` to `radix-ui` and remove the separate packages.
- Create `src/lib/site.ts` exporting `siteUrl` (`process.env.NEXT_PUBLIC_SITE_URL || "https://nackamoderaterna.se"`, without a trailing slash) and `siteName = "Nackamoderaterna"`. Replace the 8 local copies (`grep -rn "nackamoderaterna.se\"" src`) with the import.
- Move the icon list to a single module that both the site and the Studio import: e.g. `src/lib/icons/cmsIcons.ts` exporting a `{ name: LucideIcon }` map. Make `iconUtils.ts` and `sanity/schemas/components/LucideIconInput.tsx` both use it, and delete the "update BOTH files" comment.

Done when: `npm run build` passes, the Studio's icon picker shows the same icons (`npx sanity dev`), `grep -rn "nackamoderaterna.se\"" src` finds only `src/lib/site.ts`, and a re-run of the unused-file scan finds none of the files above.

### T08 Bring `README.md` up to date

Why: the README is mostly `create-next-app` boilerplate and parts of it are wrong: it describes a 5-minute revalidation schedule and a path table, while the site revalidates daily and the webhook revalidates by tag; it references `.env.example`, which didn't exist before T06; it mentions the Geist font, which isn't used; and it says nothing about the Studio, `typegen` or the scripts.

Rewrite `README.md` in English with these sections, keeping the parts that are still correct (Resend setup, webhook setup steps):

- **Overview**: one paragraph on what the site is (Next.js 16 App Router, Sanity, Vercel Pro, Resend), and where content is edited (the Sanity-hosted Studio, not a `/studio` route).
- **Getting started**: `npm install`, `cp .env.example .env.local`, `npm run dev`. Only npm, no yarn/pnpm/bun lines.
- **Environment variables**: a table of every variable in `.env.example` with what it's for, whether it's server-only, and which Vercel environments need it. It must match `.env.example` exactly.
- **Content and the Studio**: the Studio lives in this repo (`sanity.config.ts`, `sanity/schemas/`); run it locally with `npx sanity dev`; deploy with `npx sanity deploy` after the site is deployed; regenerate types with `npm run typegen` after any schema change and commit `schema.json` and `sanity.types.ts`; the icons editors can pick come from one list in `src/lib/icons/cmsIcons.ts`, shared by the site and the Studio (T07).
- **Caching and revalidation**: pages revalidate every 24 hours; the webhook revalidates by cache tag. Replace the path table with a table of document type → tag, matching `tagsForPayload` in `src/app/api/revalidate/route.ts`, and mention `src/lib/sanity/fetch.ts` as the one place fetches and tags go through. Keep the webhook setup steps and `scripts/test-revalidate.ts` for testing.
- **Contact form email**: the existing Resend section, plus the note that the in-memory rate limit doesn't hold across serverless instances (real limiting is a Vercel Firewall rule).
- **Deployment**: Vercel, pushes to `main` deploy production; PRs get previews.
- Remove the "Learn more" and "Deploy on Vercel" boilerplate and the Geist sentence.

Done when: every command in the README works from a clean checkout, and the environment variable table matches `.env.example`.

## Phase 2: Security fix and quick wins

T09 closes the one security issue in the codebase. T10, T11, T12 and T17 are the page-speed tasks; T14–T16 fix SEO problems. Measure LCP and Interaction to Next Paint in Vercel Speed Insights before and after T10–T12, and check a few pages in Google's Rich Results Test before and after T16.

### T09 Escape and validate contact form input

Why: `src/app/api/contact/route.ts` puts `name`, `email`, `phone` and `message` unescaped into the HTML email, so a visitor can inject links and content into staff inboxes.

- Add `escapeHtml()` (`&`, `<`, `>`, `"`, `'`) and apply it to every value in the `html` body. Keep the `text` body as is.
- Move the Zod schema from `src/lib/components/shared/ContactForm.tsx` to `src/lib/validation/contact.ts`. Add `max()` limits: name 100, email 254, phone 30, message 5000. Use it on both client and server; the server returns the first Zod error message (in Swedish) with status 400.
- Show the phone line only when a phone number was given (today it prints “undefined”).
- Add a honeypot: a visually hidden text input named `website` with `tabIndex={-1}` and `autoComplete="off"`. If it has a value, the server returns 200 without sending.
- Leave the in-memory rate limiter in place; real rate limiting is a **\[Human\]** step.
- **README:** in the contact form section, mention the field limits and the honeypot.

Done when: submitting `<a href="https://example.com">x</a>` as the message produces an email that shows the literal text, and a message over 5,000 characters is rejected on both client and server.

### T10 Show the first page-builder blocks without the fade-in

Why: `src/lib/components/PageBuilder.tsx` wraps every block in `AnimateOnScroll`, which renders `opacity-0` until hydration. The page hero (`PageHeader`) sits outside `PageBuilder` and is already visible, so the LCP gain is smaller than it looks, but the first blocks below the hero are still blank until JavaScript runs, and on short pages they are above the fold.

- Render blocks with `index < 2` without `AnimateOnScroll`.
- In `AnimateOnScroll.tsx`, prefix the animation classes with `motion-safe:` and render children visible (no `opacity-0`) when `prefers-reduced-motion: reduce` matches.

Done when: with JavaScript disabled, the home page shows its first two blocks; with JavaScript on, blocks further down still animate in.

### T11 Load search only when it's used

Why: `src/lib/components/search/SearchBar.tsx` (in the header) fetches the whole `/api/search-index` and builds a Fuse.js index on every page view, and imports the full Lucide icon map through `getLucideIcon`.

- Start the index fetch on the first `focus` or `pointerenter` of the search input, not on mount. Show “Söker…” in the results panel while it loads.
- Import Fuse.js dynamically at the same moment: `const { default: Fuse } = await import("fuse.js")`.
- Replace `getLucideIcon` in search results with a small fixed map from result category to one Lucide icon (news, politician, political area, political issue, page). Results lose their per-area icon; that's intended.

Done when: the network panel shows no `/api/search-index` request on page load, search still finds the same results, and `SearchBar.tsx` no longer imports `iconUtils`. (The other client components that import it are T12.)

### T12 Trim client components, the icon map and the second icon library

Why: besides `SearchBar`, five client components import `getLucideIcon` and with it the whole CMS icon map (~100 icons): `MainNav` (in the header, so on every page), `NewsFilters`, and the `columns.tsx` and `*TableFilters.tsx` files of both data tables.

- Keep the icon map on the server. Resolve icons in a server component and pass the rendered element down as a `ReactNode` prop (Lucide icons render as plain SVG on the server). For `MainNav`, resolve them in `Header.tsx` and pass an `icon` node per menu item. For `NewsFilters` and the tables, add the rendered icon to each area or option in the data the server page passes in, and render that node instead of calling `getLucideIcon`.

- Remove `"use client"` from `src/lib/components/blocks/NewsBlock.tsx`. It only renders `ExpandableNewsList`, which is already a client component.
- Replace the Tabler icons in `src/lib/components/blocks/ContactBlock.tsx` and `src/app/(app)/kontakt/ContactPageClient.tsx` with Lucide (`Mail`, `MapPin`, `Phone`, `User`), matching size and stroke. Remove `@tabler/icons-react` from `package.json`.

Done when: `grep -rln "iconUtils" src` lists no file that starts with `"use client"`, `grep -rn "@tabler" src` finds nothing, and the navigation, news filters, both tables, the contact page and the contact block look the same.

### T13 Add error pages, a skip link and root metadata

- Add `src/app/(app)/error.tsx` (client component): heading “Något gick fel”, text “Sidan kunde inte laddas just nu. Försök igen om en stund.”, a “Försök igen” button calling `reset()`, and a link to the home page. Style it like `not-found.tsx`.
- Add `src/app/global-error.tsx` with the same text in minimal standalone HTML.
- In `src/app/(app)/layout.tsx`, add a skip link as the first element in `<body>`: “Hoppa till innehåll”, visually hidden until focused, pointing at `<main id="main">`.
- Export root `metadata` from the layout with `metadataBase` (from `NEXT_PUBLIC_SITE_URL`), `title: { default: "Nackamoderaterna", template: "%s | Nackamoderaterna" }` and `openGraph.siteName`. Use `siteUrl` and `siteName` from `src/lib/site.ts`. Then remove the manual “| Nackamoderaterna” suffix in `generateMetadata` calls so titles aren't doubled.
- In the layout's `<head>`, remove the preconnect and dns-prefetch to `vitals.vercel-insights.com`: Vercel Analytics and Speed Insights now report to the site's own `/_vercel/insights`, so the extra connection is wasted. Keep the `cdn.sanity.io` preconnect.

Done when: pressing Tab on any page focuses the skip link first, page titles read “X | Nackamoderaterna” exactly once, and throwing in a page component shows the custom error page.

### T14 Fix the duplicate home page, icons and manifest

Why: the home page is the page document with slug `hem`, but `allPageSlugsQuery` doesn't exclude it. So `/hem` is both in the sitemap and rendered by `[slug]/page.tsx` as a copy of `/` with its own canonical URL. Separately, `src/app/` only serves files with Next's special names, and there is no `public/` folder: `apple-touch-icon.png`, `android-chrome-192x192.png`, `android-chrome-512x512.png`, `favicon-16x16.png`, `favicon-32x32.png` and `site.webmanifest` are never served. Only `favicon.ico` works. The manifest also has an empty `name`.

- Exclude `hem` in `allPageSlugsQuery` (`slug.current != "hem"`), so it drops out of both the sitemap and `generateStaticParams`.
- Add a permanent redirect from `/hem` to `/` in `next.config.ts`, next to the existing redirects.
- Rename `src/app/apple-touch-icon.png` to `src/app/apple-icon.png`, and `android-chrome-512x512.png` to `src/app/icon.png`. Delete `favicon-16x16.png`, `favicon-32x32.png` and `android-chrome-192x192.png` (`favicon.ico` and `icon.png` cover them).
- Replace `site.webmanifest` with `src/app/manifest.ts` returning `name: "Nackamoderaterna"`, `short_name: "Nackamoderaterna"`, `lang: "sv"`, `start_url: "/"`, `display: "browser"`, the 512 icon (and a 192 version generated from it if the designer wants one), and the brand colour from `globals.css` as `theme_color`.

Done when: `/hem` returns a 308 to `/`, `/sitemap.xml` doesn't contain `/hem`, and `/apple-icon.png`, `/icon.png` and `/manifest.webmanifest` return 200 and are linked from the `<head>`.

### T15 Render breadcrumbs on the server

Why: `src/lib/components/shared/Breadcrumb.tsx` is a client component in the layout. It builds the labels from the URL, and detail pages replace the last label through `SetBreadcrumbTitle`, which runs in a `useEffect`. So the server HTML, which is what search engines read, shows a prettified slug (e.g. “Erik-svensson”), which changes to the real title after hydration and shifts the layout. Every detail page also builds the same trail a second time for its breadcrumb JSON-LD with `buildBreadcrumbJsonLd`.

- Change `Breadcrumb` into a server component that takes `items: { name: string; url?: string }[]`, the same shape `buildBreadcrumbJsonLd` takes, and renders both the visible trail and the JSON-LD script from it. Keep the current markup and styles.
- Remove `<Breadcrumb />` from the layout. Render it in each page instead, just above the page content, passing the same items the page already builds for its JSON-LD. Listing pages get two-item trails (“Hem” plus the listing). The home page renders none, as today.
- Delete `BreadcrumbTitleContext.tsx` (provider, hook and `SetBreadcrumbTitle`) and the `BreadcrumbTitleProvider` wrapper in the layout.

Done when: `grep -rn "BreadcrumbTitle" src` finds nothing, the HTML source (view-source, not devtools) of a politician page shows the politician's name in the breadcrumb, and the breadcrumb trail and its JSON-LD match on every page type.

### T16 Improve structured data, canonicals and share images

- Home page (`src/app/(app)/page.tsx`): replace the bare `Organization` JSON-LD with a `@graph` of a `PoliticalParty` (schema.org type; it's an `Organization`) with `"@id": "${siteUrl}/#organization"`, `name`, `url`, `logo` (from `globalSettings.logo`, built at 512 px) and `sameAs` (the social links in `globalSettings`, if any), plus a `WebSite` with `"@id": "${siteUrl}/#website"`, `name`, `url`, `inLanguage: "sv-SE"` and `publisher` pointing at the organization `@id`. No `SearchAction`: search has no URL to point to.
- In the `NewsArticle`, `Event` and `Person` JSON-LD, replace the inline `{ "@type": "Organization", name }` objects for `author`, `publisher`, `organizer` and `memberOf` with `{ "@id": "${siteUrl}/#organization" }`.
- `/nyheter`: give each paginated page its own canonical URL (`/nyheter?page=2` points to itself; page 1 stays `/nyheter`). Filter parameters (`area`, `type`) are left out of the canonical, as today. Do the same on any other listing that paginates with `?page=`.
- In `generateMetadata` in `src/lib/utils/seo.ts`, add `width: 1200`, `height: 630` and `alt` (the title) to the Open Graph image, since every share image is built at that size (after T02).

Done when: Google's Rich Results Test finds no errors on the home page, a news article, an event and a politician page, and `/nyheter?page=2` has `<link rel="canonical" href="…/nyheter?page=2">`.

### T17 Load all Sanity images through one custom loader

Why: `SanityImage` is a client component only because it passes a `loader` function to `next/image`, and functions can't be passed from server components. Its loader also passes only the width, so non-`fill` images lose their crop height in the srcset. Next 16 also deprecated the `priority` prop in favour of `preload`.

- Add `src/lib/sanity/imageLoader.ts` and set `images: { loader: "custom", loaderFile: "./src/lib/sanity/imageLoader.ts" }` in `next.config.ts`. The loader takes `{ src, width, quality }`. For `cdn.sanity.io` URLs it sets `w` and `q` on the URL and keeps every other parameter (rect, h, fit, auto). Any other URL is returned unchanged.
- In `SanityImage`, build the base URL on the server with `buildImageUrl` (crop, hotspot, aspect-ratio height, `auto=format`), pass it as `src`, drop the `loader` prop and `"use client"`. Do the same for the `next/image` in `SearchBar`.
- The YouTube thumbnail in `LiteVideoEmbed.tsx` is the only non-Sanity image; give it `unoptimized` (YouTube already serves a sized JPEG). Then remove `images.formats` and the `i.ytimg.com` remote pattern from `next.config.ts`; neither does anything with a custom loader.
- Replace `priority` with `preload` in `SanityImage`, `NewsArticleImage`, `ContentHero` and `PageHeader`, and remove `priority={false}` in `LiteVideoEmbed`.
- **README:** add a short "Images" section: Sanity images go through `SanityImage` and the custom loader in `src/lib/sanity/imageLoader.ts`, so Vercel's image optimisation isn't used; non-Sanity images need `unoptimized`; use `preload` only on the one LCP image per page.

Done when: `SanityImage.tsx` has no `"use client"`, a cropped image with a fixed aspect ratio keeps that ratio at every srcset width, the LCP image on the home page and a news article is still preloaded (a `<link rel="preload" as="image">` in the `<head>`), and `next build` shows no `priority` deprecation warning.

## Phase 3: Password-protected news

After this phase, an editor can tick “Lösenordsskyddad” on a news article and set its password. Visitors see the public header and an inline password form; the body, body images and attachments arrive only after a correct password. The code works while the datasets are still public, but it is only secure after the **\[Human\]** dataset switch.

### T18 Add the protection fields to the news schema

In `sanity/schemas/documents/news.ts`:

- Add a group `{ name: "access", title: "Åtkomst" }`.
- Add `isProtected` (boolean, title “Lösenordsskyddad”, `initialValue: false`, group `access`). Description: “Bara besökare med lösenordet kan läsa artikeln och ladda ner bifogade dokument. Rubrik, ingress och huvudbild syns fortfarande för alla.”
- Add `accessPassword` (string, title “Lösenord”, group `access`, `hidden: ({ document }) => !document?.isProtected`). Description: “Dela lösenordet med dem som ska ha tillgång. Om du ändrar det måste alla ange det nya lösenordet.” Custom validation: when `isProtected` is true, required and at least 6 characters (“Ange ett lösenord”, “Minst 6 tecken”).
- Fix the preview: it selects `date: "publishedAt"`, which doesn't exist. Select `title`, `mainImage`, `isProtected`, `dateOverride` and `_createdAt`, and in `prepare` show the date (Swedish format) as subtitle, prefixed with “Lösenordsskyddad · ” when protected.
- Run `npm run typegen`.

Done when: in `npx sanity dev`, the toggle shows the password field, publishing a protected article without a password is blocked, and the document list shows date and protection status.

### T19 Make the Sanity client server-only with a read token

- In `src/lib/sanity/client.ts`: add `import "server-only"` and `token: process.env.SANITY_API_READ_TOKEN`. Keep `useCdn` as is.
- Check that nothing in `scripts/` or any client component imports `client.ts` (after T01, T03 and T06 nothing should). If something does, stop and report.
- Add `server-only` to `dependencies` (`npm install server-only`).
- Add `SANITY_API_READ_TOKEN` and `NEWS_ACCESS_SECRET` to `.env.example`.
- **README:** add both to the environment variable table (server-only, all environments), with how to create them: a Viewer token in sanity.io/manage → API → Tokens, and `openssl rand -base64 32`. Note that the client is server-only, so new code that needs Sanity data in the browser must go through a server action or route.

Done when: the build passes, and the token string doesn't appear anywhere in `.next/static` after a build with a dummy token set.

### T20 Add the access-cookie helpers

Create `src/lib/news-access.ts` with `import "server-only"`:

```ts
const cookieName = (id: string) => `news_access_${id.replace(/[^a-zA-Z0-9-]/g, "")}`;

function accessToken(id: string, password: string) {
  const pwHash = createHash("sha256").update(password).digest("hex");
  return createHmac("sha256", requireSecret()).update(`${id}:${pwHash}`).digest("base64url");
}

export function passwordMatches(input: string, stored: string) { /* timingSafeEqual on sha256 of both */ }
export async function hasAccess(id: string, password: string) { /* compare cookie with accessToken using timingSafeEqual */ }
export async function grantAccess(id: string, password: string) {
  (await cookies()).set(cookieName(id), accessToken(id, password), {
    httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 30,
  });
}
```

`requireSecret()` throws if `NEWS_ACCESS_SECRET` is missing or shorter than 32 characters. Hash both strings before `timingSafeEqual` so different lengths don't throw.

Done when: a unit check (a small `tsx` script is fine, not committed) shows that the right password grants access, a wrong one doesn't, and changing the stored password invalidates an existing token.

### T21 Update queries, sitemap and metadata for protected articles

- Add `"isProtected": coalesce(isProtected, false)` to `newsCardFields` (T04), so every list gets it.
- In `newsQuery` (`src/lib/queries/nyheter.ts`), after the `...` spread, override the sensitive fields:

```groq
"accessPassword": null,
"body": select(isProtected == true => null, body),
"documents": select(isProtected == true => null, documents[]{ title, "url": file.asset->url, "originalFilename": file.asset->originalFilename }),
"documentCount": count(documents),
```

- In the same query, filter protected items out of `relatedByPoliticalArea` when the current article is protected, and add `isProtected` to `seriesNews`.
- Add `protectedNewsContentQuery` (by slug): `_id`, `isProtected`, `accessPassword`, `body` with image blocks expanded to `asset->{ _id, url, metadata{ dimensions } }`, and `documents[]{ title, "asset": file.asset->{ _id, url, mimeType, originalFilename } }`. Only server actions and the media route may use it.
- Add `isProtected` to `allNewsSlugsQuery`. Keep protected slugs in `generateStaticParams`; filter them out in `src/app/sitemap.ts`.
- In `generateMetadata` of `nyheter/[slug]/page.tsx`, add `robots: { index: false, follow: true }` for protected articles.
- Add `isProtected` and `documentCount` to the types in `src/lib/types/news.ts`.

Done when: for a protected article, the built page's HTML and RSC payload contain neither body text, nor file URLs, nor the password, and the sitemap omits it.

### T22 Add the unlock and content server actions

Create `src/app/(app)/nyheter/[slug]/actions.ts` (`"use server"`):

- `getProtectedContent(slug)`: fetch with `protectedNewsContentQuery`; if not protected or `hasAccess` fails, return `{ locked: true }`; otherwise return `{ locked: false, content }`.
- `unlockArticle(slug, password)`: if `passwordMatches`, call `grantAccess` and return the content in the same response; otherwise wait 400 ms and return `{ ok: false }`.
- Shared `toClientContent()`: replace each body image block with `{ _type: "protectedImage", _key, src: "/api/nyheter/<slug>/media/<assetId>", alt, width, height }`, and map documents to `{ title, filename, href }` with the same media route. Never return `accessPassword` or a cdn.sanity.io URL.

Done when: `grep` of the action's JSON response for a protected test article finds no `cdn.sanity.io` and no password.

### T23 Add the protected media route

Create `src/app/api/nyheter/[slug]/media/[assetId]/route.ts` with `runtime = "nodejs"` and `dynamic = "force-dynamic"`. `GET`:

1. Fetch with `protectedNewsContentQuery`. 404 if missing or not protected.
2. 401 unless `hasAccess(_id, accessPassword)`.
3. 404 unless `assetId` is one of this article's document or body-image assets.
4. For images, forward only `w` (max 2000), `h`, `fit`, `auto`, `q` to the Sanity URL.
5. Stream the upstream body (this avoids Vercel's 4.5 MB response limit) with `Content-Type` from upstream, `Content-Length` only if upstream sends it, `Content-Disposition: inline; filename*=UTF-8''<encoded original name>`, `Cache-Control: private, no-store` and `X-Robots-Tag: noindex`.

Done when: without the cookie the route returns 401, with it a PDF over 5 MB downloads completely, and an asset ID from another article returns 404.

### T24 Build the password gate on the article page

Create `src/lib/components/news/ProtectedArticle.tsx` (client) and use it in `nyheter/[slug]/page.tsx` in place of the `PortableText` body when `news.isProtected`. The header (badge, title, areas, date, excerpt, main image) stays as is, plus a “Lösenordsskyddad” badge with a `Lock` icon next to the type badge.

- On mount: call `getProtectedContent`. While waiting, show a skeleton of 4–5 text lines, so returning visitors don't see the form flash.
- Locked: a card in the site's style (`rounded-lg border`, brand-coloured `Lock` icon) with heading “Den här artikeln är lösenordsskyddad”, text “Ange lösenordet du har fått för att läsa artikeln och ladda ner bifogade dokument.”, a labelled password input (“Lösenord”, `autoComplete="current-password"`, show/hide toggle with `Eye`/`EyeOff`), and a “Lås upp” button (disabled when empty; spinner and “Låser upp…” while pending). Enter submits.
- Wrong password: destructive border on the input; error under it in an `aria-live="polite"` region: “Fel lösenord. Kontrollera stavningen och försök igen.”; input text selected; a short shake on the card wrapped in `motion-safe:`. From the second wrong attempt, add: “Har du inte fått något lösenord? \<Kontakta oss>” linking to `/kontakt`.
- Unlocked: fade the body in (no reload) and move focus to the start of the body. Render with the shared `portableTextComponents` plus a `protectedImage` type rendering a plain `<img>` with `src` + `?w=1200&auto=format`, `width`, `height`, `alt` and `loading="lazy"`. If the shared components can't run in a client component, make a client copy that reuses the same styles.
- Under the gate, while locked, show a “Läs vidare” section with three unprotected articles (same political area first, otherwise latest) using `NewsCard`. Fetch them server-side in the page and pass them in.

- **README:** add a "Password-protected news" section: how editors turn it on (the “Åtkomst” group, “Lösenordsskyddad”, “Lösenord”), what stays public (title, date, badges, areas, excerpt, main image), that changing the password locks everyone out, that unlocking lasts 30 days, that it depends on the dataset being private, and where the code lives (`src/lib/news-access.ts`, `nyheter/[slug]/actions.ts`, the media route).

Done when: the flows above work on desktop and mobile widths, keyboard-only, and with a screen reader announcing the error.

### T25 Show attachments as locked in the sidebar

In `src/lib/components/news/NewsSidebar.tsx`:

- Locked and `documentCount > 0`: show the “Dokument” box with a `Lock` icon and “{n} bifogade dokument – lås upp artikeln för att ladda ner” (“dokument” is the same in singular and plural). Don't show file titles.
- Unlocked: the normal list, with `href` from the server action (media route) and the existing `download` attribute.
- `ProtectedArticle` needs to share unlocked state with the sidebar: lift it into a small client provider wrapping both, or render the sidebar's document box from `ProtectedArticle` via a portal target. Pick the simpler one and note it in the commit.

Done when: the sidebar switches from the locked box to working download links on unlock without a reload.

### T26 Mark protected articles in every list and in search

- `NewsCard`: add `isProtected?: boolean`. When true, show a `Lock` icon (`aria-hidden`) plus the text “Lösenordsskyddad” next to the date, in the date's muted style.
- Pass the prop at every call site: `nyheter/NewsListing.tsx`, `ExpandableNewsList`, `NewsBlock`, the related list in `nyheter/[slug]/page.tsx`, and the area, category and political-issue pages.
- Series list in `NewsSidebar`: a small `Lock` icon before protected titles.
- Search: add `isProtected` to the news part of `searchQuery` and `SearchItem`; show the lock icon on those results. Titles and excerpts stay searchable.

Done when: one protected test article shows the indicator in each place listed above.

## Phase 4: Refactors and tooling

These tasks reduce duplication and catch regressions earlier. None changes behaviour, so each can be merged on its own after Phase 3.

### T27 Add `listingMetadata` and a `<JsonLd>` component

- In `src/lib/utils/seo.ts`, add `listingMetadata(key, { title, description, url })`. It fetches the listing page by key plus the SEO defaults and returns `Metadata`, with the same fallbacks the pages use today. Use it in the eight listing pages: `nyheter`, `politik`, `politik/kategori`, `politik/sakfragor`, `politiker`, `omrade`, `evenemang`, `kontakt`.
- Add `src/lib/components/shared/JsonLd.tsx` (`<JsonLd data={…} />`, a server component rendering the `<script type="application/ld+json">`). Replace the inline script blocks in the 15 pages that have them, and use it in `Breadcrumb` (T15).

Done when: each listing page's `generateMetadata` is a single call, and the rendered `<head>` and JSON-LD of every changed page are unchanged.

### T28 Replace `any` and casts with generated query types

- Wrap queries in `defineQuery` (from `next-sanity`) so `sanity typegen generate` emits result types per query. Start with `nyheter.ts`, `pages.ts` and `politik.ts`.
- Use the generated result types in pages and components. Remove hand-written duplicates such as `NewsListItem` in `NewsListing.tsx` and the `as unknown as { _updatedAt?: string }` casts on the news page.
- Replace `any` in `PageBuilder.tsx`, the block components, `SanityImage` and `PortableTextComponents` with generated types or `SanityImageSource`.

Done when: `grep -rn ": any\|as any\|<any" src` returns at most 10 lines (from about 60), and `grep -rn "as unknown as" src` returns none.

### T29 Merge the two data tables into a generic `DataTable`

- Create `src/lib/components/shared/data-table/` with a generic `DataTable<T>`, `TableSearch`, `ViewSwitcher` (grid/table toggle, keeping the current `dynamic()` import of the table) and a filter-config type.
- Reduce `politician/politicians-table/` and `politics/political-issues-table/` to their `columns.tsx`, filter config and grid-card rendering.

Done when: the politicians page and political issues page behave exactly as before (search, filters, view toggle, sorting, URL state), and the two folders together are under 900 lines (from about 1,975).

### T30 Add a lint and type-check GitHub Action

Create `.github/workflows/ci.yml` running on pull requests and pushes to `main`: Node 20, `npm ci`, `npm run lint`, `npx tsc --noEmit`. No build step; Vercel previews cover that.

- **README:** add a line under Deployment that PRs and pushes to `main` run lint and type-check in GitHub Actions, and that a red check should block merging.

Done when: the workflow passes on the feature branch.

### T31 Merge `PageHeader` and `ContentHero` into one hero

Why: after T07 deletes `PageHero` and `PoliticianHero`, two hero components are left that both render an image, an `h1` and optional content (`PageHeader`, 111 lines; `ContentHero`, 91 lines). `ListingHeader` (29 lines) is a text-only variant.

- Compare the two and merge them into one `PageHeader` with the props both need (e.g. `variant: "page" | "content"`), keeping each page's current look. Keep `ListingHeader` separate unless it fits as a third variant without extra props.
- Update every page that uses either component.

Done when: only one image hero component remains, and the home page, a landing page, a news article, an event, a politician and a political area page look the same as before (compare screenshots at mobile and desktop widths).

## Human steps and rollout

These steps need access to Sanity, Vercel or the client, so the agent doesn't do them. The dataset switch is the only step that can take the live site down, so it's rehearsed on `dev` first and can be undone in one click.

**Before Phase 3**

- [ ] Create a Viewer token in sanity.io/manage → API → Tokens. One token covers both datasets.
- [ ] Generate a secret: `openssl rand -base64 32`.
- [ ] Set `SANITY_API_READ_TOKEN` and `NEWS_ACCESS_SECRET` in `.env.local` and in Vercel for all environments. Neither may start with `NEXT_PUBLIC_`.

**Rehearsal on `dev` (after Phase 3)**

- [ ] Copy production into dev: `npx sanity dataset export production prod.tar.gz`, then `npx sanity dataset import prod.tar.gz dev --replace`.
- [ ] Deploy the branch to a Vercel preview with `NEXT_PUBLIC_SANITY_DATASET=dev`.
- [ ] Make `dev` private in sanity.io/manage → Datasets.
- [ ] Check that the preview still loads pages with content. If content is missing, test whether the API CDN serves token requests for a private dataset; if not, set `useCdn: false` in `client.ts` (Next's fetch cache still applies).
- [ ] Point a local Studio at `dev` by temporarily setting `dataset: "dev"` in `sanity.config.ts` (don't commit it) and running `npx sanity dev`. Protect a test article, then run the test checklist below on the preview.

**Production**

- [ ] Ask the client whether anything else reads the Sanity dataset (another site, app, newsletter tool, automation). Anything without a token stops working when the dataset goes private.
- [ ] Merge and deploy the site first.
- [ ] Then deploy the Studio: `npx sanity deploy` from the repo root. In this order, an editor can't tick “Lösenordsskyddad” while the live site still shows the article to everyone.
- [ ] Make `production` private. Immediately check the home page, news list, a normal article, a protected article, "load more" on `/evenemang`, search, and editing in the hosted Studio.
- [ ] If anything breaks, set `production` back to public in sanity.io/manage. It takes effect at once, with no deploy.
- [ ] Delete `dev`, or keep it private. A public `dev` with a copy of production would expose protected articles.
- [ ] Add a Vercel Firewall rate-limit rule for POST requests to `/api/contact`, and optionally to `/nyheter/*` (the unlock action), if the Pro plan includes it. Otherwise note it for later.
- [ ] Tell editors that the excerpt and main image of a protected article stay public, and that changing the password locks everyone out.

**Test checklist for Phase 3**

- [ ] An unprotected article looks and works exactly as before, including its documents.
- [ ] A protected article's page source and RSC payload contain no body text, file URLs or password.
- [ ] A GROQ query against the private dataset without a token returns nothing.
- [ ] A wrong password shows the error, keeps focus in the field, and shows the contact line on the second attempt.
- [ ] The right password shows body, images and documents without a reload; a reload or a new visit opens the article without the form.
- [ ] Changing the password in Studio locks the article again; unlocking one article doesn't unlock another.
- [ ] The media route returns 401 without a cookie, 404 for an asset from another article, and streams a PDF over 5 MB.
- [ ] Lock indicators show in the news list, NewsBlock, area and category pages, related lists, series sidebar and search.
- [ ] The protected article is missing from the sitemap and has `noindex`.
- [ ] Local dev, a Vercel preview and production all fetch content with the token.

**Effort**

| Work | Your time |
| --- | --- |
| Phases 1–2 (review, test, merge) | 4–5 h |
| Phase 3 (review, test, rehearsal, switch, client briefing) | 4–5 h |
| Phase 4 (review, test, merge) | 2.5–3.5 h |
| **Total** | **10.5–13.5 h** |

The agent writes the code; these hours are review, testing and the steps above. For the client, quote the password feature at 4–6 hours as discussed; the rest is maintenance work.

## Open questions

None of these block Phases 1–2. The first two should be answered before the production switch in Phase 3.

- [ ] **Client:** does anything besides the website read the Sanity dataset (an app, newsletter tool, automation)?
- [ ] **Client:** should protected articles appear in site search by title and excerpt (the plan's default), or be left out of search entirely?
- [ ] **Client:** is 30 days the right time for an article to stay unlocked?
- [ ] **Designer:** `globals.css` lists Inter first in the font stack, but Inter is never loaded, so visitors see Segoe UI, Roboto or Helvetica Neue depending on platform. Load Inter with `next/font`, or remove it from the stack? This becomes a task once decided.

This plan replaces the earlier [password-protected news plan](https://claude.ai/artifact/2vqU3uerwonnK8GZQn5KiX) and [code review](https://claude.ai/artifact/PMDdWoUQL3TSizBK5qW6dh), which keep the longer reasoning behind each decision.