# PLAN.md

## Concept: The Signature
A cinematic, typography-led portfolio. One continuous fine line connects every chapter.

## Sections (build one at a time, stop for review)
- [x] 1. Hero: approved. Do not change.
- [ ] 2. About is ready for review. The signature descends into the first saved bio paragraph and three highlights. The layout supports a fourth highlight.
- [ ] 3. Projects. VeilCrypt and the reusable story template are ready for review. Wait for approval before adding the other five projects.
- [ ] 4. Technical Skills is ready for review. All eight categories follow the saved order. The desktop circuit closes after Tools, and mobile uses a vertical path. Reduced motion shows the completed layout.
- [ ] 5. Experience: show only if data exists.
- [x] 6. GitHub. The Living Thread draws weekly activity, opens featured repository cards, and unfolds into the contribution calendar, totals and language bar.
- [ ] 7. Services is ready for review. The interactive list becomes an accordion on smaller screens. Discuss selects the service in Contact.
- [ ] 8. Contact and Footer are ready for review. The signature line connects the invitation to the existing Loop logo.

## Logo and navigation
- [x] Implemented concept 03 (Loop) in the shared brand link, SVG favicon and 180, 192 and 512px app icons.
- [x] Added the signature indicator, scroll progress, compact bar, full-screen mobile menu and keyboard focus handling.

## Backend
- [x] Verified in code that the Express API, admin About editor, MongoDB storage and session authentication exist.
- [ ] Configure env (MongoDB, Cloudinary), run seed script.
- [ ] Test live API reads and admin saves once `PORTFOLIO_API_URL` and `MONGODB_URI` are configured. Previews use saved local data.
- [x] Added editable Skills captions. Public and admin reads supply defaults for older documents. The schema accepted both old and updated data.

## About checks
- The production build and About lint passed.
- Chrome at 360, 768, 1440 and 1920px showed no About overflow, overlap, layout shifts or console errors. Verified server-rendered headings and intro, sequential scroll reveals and reduced motion.
- The navbar now compacts using transforms. Chrome recorded no navigation shifts during the scroll checks.

## Navigation and Skills checks
- Chrome checks at 360, 768, 1440 and 1920px found no horizontal overflow or console errors. Checked mobile keyboard navigation, Escape, focus return, anchor clearance, hover, scroll reversal and reduced motion.
- All 36 local brand SVGs loaded. Sources are [SVGL](https://svgl.app/) and [Simple Icons](https://github.com/simple-icons/simple-icons) for Axios. Non-brand skills retain the existing symbols.
- Production build passed. Lint reported zero errors and three existing admin navigation warnings.

## Projects pilot
- [x] Captured the live VeilCrypt home page at 1680×1050 and 390×844, plus the Encrypt and Decrypt pages at 1440×960. The envelope uses the sample filename `notes.txt`.
- [x] Verified the seed, public API and an admin style change against isolated local MongoDB. Added and removed a temporary test record to check automatic routing, hidden scenes, duplicate slug rejection and the next-project link. The configured deployment database is still pending.
- [x] Checked 80 automatic style combinations for uniqueness, explicit selection priority and stability after reordering. Checked legacy project defaults and invalid layout rejection.
- [x] Verified server-rendered story text, one h1, canonical and Open Graph metadata, JSON-LD and the sitemap entry. Production build passed. Lint had zero errors and three existing admin navigation warnings.
- [x] Local Chrome at 360, 768, 1440 and 1920px showed no horizontal overflow or console errors on the showcase and story. Checked keyboard entry, shared navigation, image loads, mobile stacking, desktop sticky zoom and reduced motion. Confirmed the envelope loads near the viewport and its flap aligns when sealed.
- Local sequential story checks recorded 128–192ms LCP and zero CLS. The sampled navigation control interactions took 56–80ms. With five tabs running concurrently, story LCP was 348–648ms and one reduced-motion homepage run reached 2.66s. Field INP remains unverified.
- [ ] After review, use real captures for the other projects. Use sample data for signature visuals and measured sizes only for BytePress.

## Project flow and public links
- [x] All six project stories keep their step text in the server HTML. Checked forward and reverse scrolling, fades and reduced-motion lists in Chrome at 360 and 1440px. BytePress also passed scroll stops at both animation boundaries.
- [x] Verified social placeholders are hidden and canonical, Open Graph, sitemap and robots URLs use `NEXT_PUBLIC_SITE_URL` with both saved data and a local API fixture. Set the public origin in the deployment environment before building.
- [x] Apply `NEXT_PUBLIC_GOOGLE_VERIFICATION` to API and fallback content and render the verification tag in the initial HTML head.
- [x] Production build passed. Lint reported zero errors and three existing admin navigation warnings.

## GitHub checks
- GitHub GraphQL supplies daily counts and public owner repositories. The server revalidates hourly, retains the last successful response on failure and has a saved public snapshot for cold starts. Featured knots use the creation week or an in-range update for older repos. The language bar counts repos with a primary language.
- Verified live reads and server-rendered totals. Local failure tests covered missing credentials, pagination, rejection of nonpublic results and retaining the last good data after failed refresh and expiry.
- Tested refresh and publishing selections against an isolated MongoDB and Express instance. Verified matching public and admin timestamps and denial after logout. Configure `PORTFOLIO_API_URL` and `MONGODB_URI` for the real admin environment. Set read-only `GITHUB_TOKEN` on the Next.js server.
- Production Chrome checks at 360, 768, 1440 and 1920px found no horizontal overflow, public console errors or measured GitHub layout shifts. Checked hover, drag, touch selection, arrow keys, Home, End, Escape and reduced motion.
- Production build passed. Lint had zero errors and three existing admin navigation warnings.

## How it works builder and The Index
- [x] Added six data-driven animations, automatic suggestions from tags, manual overrides, and a shared admin and story preview. Animated flows require 3–5 titled steps. The six existing projects retain their handcrafted visuals.
- [x] Home follows admin order and links to `/projects` above six items. The Index uses each project's category or its tags when the category is blank. Filters use the URL and preserve browser history.
- [x] Tested adding and removing a seventh project through the isolated Express and MongoDB API. Verified home ordering, a 32-project gallery with one preview image, filtering, hover, focus, Back, and server-rendered stories for all six types. Confirmed the public test API returned the original six after cleanup.
- [x] Tested a blank admin project, the five-step cap, reordering, overrides and live previews. Production Chrome checks on home, The Index, story and admin at 360, 768, 1440 and 1920px found no horizontal overflow or console errors. Checked reduced motion on the mobile index and flow.
- [x] Production build passed. Lint reported zero errors and three existing admin navigation warnings.

## Services, Contact and Footer checks
- Refined Services and Contact with compact spacing, a selected-service line, keyboard navigation and label/underline focus indicators. Name and email share a row when space allows. On mobile the form precedes the contact details.
- Verified all four field focus styles, responsive layout, service selection and keyboard navigation in production Chrome at 360, 768, 1440 and 1920px without horizontal overflow or console errors. Checked validation and reduced motion at 360px. Build passed and lint retained three existing admin warnings.
- Verified server-rendered content, admin edits, older document defaults and the selected service in an unread message using isolated Express and MongoDB instances. The form clears only after a confirmed receipt.
- Checked validation, pending state, draft retention after an unconfirmed response, honeypot rejection and rate limiting. Tested the copy handler with a simulated clipboard. Only the saved GitHub profile appears in the footer.
- Production Chrome at 360, 768, 1440 and 1920px showed no horizontal overflow or console errors. Checked accordion and desktop selections, service preselection, line alignment with the logo, mobile reduced motion and back to top.
- The normal production build passed. Lint reported zero errors and three existing admin navigation warnings.

## Finish
- [ ] SEO: metadata, Open Graph, sitemap, robots, JSON-LD.
- [ ] Performance and accessibility pass, report measured results only.
- [ ] Security review and deploy.


## Backend control audit

- [x] Recorded the initial source audit and the final control table in [PORTFOLIO-AUDIT.md](PORTFOLIO-AUDIT.md).
- [x] Verified layout, color, metadata, homepage section changes, project visibility and ordering, and manual GitHub content against temporary MongoDB and the production frontend.
- [x] Created, edited, reordered and deleted project fixtures through the API and admin. Verified custom-section editing, public readback, stale-write and invalid-data rejection, logged-out protection, and fixture cleanup.
- [x] Verified older content receives defaults and rerunning the seed preserves an existing document.
- [x] Production build and lint passed. Chrome checked the homepage, index, story, 404, and admin at 360, 768, 1440 and 1920px. Public asset requests passed for the homepage, index and all six story pages. Sign-out completed without a browser console error.
- [ ] Verify with the deployment MongoDB and Cloudinary upload configuration. Neither was available in this checkout.

## Standalone admin

- [x] Moved the workspace into the root `admin/` app. Verified access at `/admin` through the public client and directly on a separate HTTPS origin.
- [x] Verified secure login and logout, protected routes, overview loading and retry, inbox read state and counts, entry visibility, project CRUD and ordering, and the project flow preview.
- [x] Validated image uploads with temporary storage. The admin published the returned image URL and Chrome loaded it on the public story. Restored the seed and removed the temporary database.
- [x] Both frontend builds and lint passed. Chrome found no unexpected console errors or admin overflow at 360, 768, 1440, or 1920px.
- [x] Verified the standalone admin redirect, HTTPS session and origin checks, a persisted save, upload size limits, and logout against a disposable local MongoDB instance. Both clean frontend builds and the server dependency audit passed.
- [ ] Deploy the Vercel root redirect and verify `/` returns a 307 to `/admin`. The current live `/admin` and `/admin/login` routes return 200.
- [ ] Verify against deployment MongoDB and Cloudinary and rotate any active credentials previously committed in the example.
