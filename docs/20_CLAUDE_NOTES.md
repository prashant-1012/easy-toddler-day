# 20 — Claude Notes

Internal working notes: version-specific facts discovered during
Phase 1 analysis, decisions made, and things still pending input.

## Next.js 16.2.12 — differences from general Next.js knowledge

Confirmed by reading `node_modules/next/dist/docs/` directly (per
`AGENTS.md` instruction) rather than assuming prior training data
still applies:

- **`middleware.ts` → `proxy.ts`**: request-interception file was
  renamed. Not needed for this project (no auth/redirects), but don't
  reach for `middleware.ts` if it ever comes up.
- **New global route-prop helpers**: `PageProps<'/route/[param]'>` and
  `LayoutProps<'/route'>` are auto-generated (via `next dev`/`next
  build`/`next typegen`) and globally available with no import —
  prefer these over hand-rolling `{ params: Promise<{...}> }` prop
  types on page/layout components.
- **`params`/`searchParams` are Promises** and must be `await`ed — this
  matches recent-era Next.js, confirmed still true here, not a
  regression to worry about.
- **Tailwind CSS v4 is CSS-first**: `app/globals.css` already uses
  `@import "tailwindcss"` + `@theme inline` instead of a
  `tailwind.config.js`/`.ts` file. All new design tokens (color,
  fonts) get added as CSS custom properties in `globals.css`, not in a
  JS config file that doesn't exist in this setup.
- **`lucide-react` is on `1.28.0`**, not the more commonly seen `0.x`
  line — checked `package.json`; standard named-icon-import usage
  (`import { IconName } from 'lucide-react'`) is unaffected, no API
  migration needed for this project's usage.

## Business decisions confirmed by project owner (2026-08-02)

- WhatsApp checkout number: `+91 79720 52896` (real, confirmed).
- Product names/descriptions/prices for the 6 existing workbook
  images: **placeholder** content to be drafted, clearly marked for
  later replacement.
- Brand color palette: initially approved (2026-08-02), then
  **corrected the same day** after the owner pointed out the theme
  didn't actually match the logo's real colors. The original palette
  was invented (inspired by the four reference brands) without
  sampling the logo file itself. Re-derived by extracting dominant
  colors from `easytoddlerday-removebg.png` programmatically: Coral
  `#F0475F` ("easy"/heart), Sky `#2F9CD8` ("toddler"), Sage `#2FA854`
  ("day"). Marigold was demoted from primary to a minor accent since
  it isn't actually a dominant logo color. See
  [07_COLOR_SYSTEM.md](./07_COLOR_SYSTEM.md) for the corrected
  palette and the contrast math behind using Coral Dark (not bright
  Coral) as the solid button fill.
- **Navbar logo asset**: the source PNG
  (`easytoddlerday-removebg.png`) is a 500×500 canvas where the actual
  visible logo content is only ~156px tall (~31% of the canvas),
  centered with heavy transparent padding above/below. Rendering it at
  a normal navbar height left the visible logo tiny even though the
  container looked reasonably sized — this was the root cause of the
  "logo looks too small" feedback, not just a sizing tweak. Fixed by
  cropping to the content's alpha bounding box and saving a new
  derived asset, `public/images/easytoddlerday-logo-cropped.png`
  (490×156, ~3.14:1) — the original file is untouched. The Navbar now
  renders the cropped asset. If the logo file is ever replaced,
  re-run the same crop (find the alpha-channel bounding box, trim to
  it) rather than reusing the stale cropped file.
- Wherever the brand name appears as **text** (not the logo image),
  use `components/ui/Wordmark.tsx`, which colors "easy"/"toddler"/"day"
  to match the logo exactly, rather than a plain single-color heading.
  Wired into the Footer; consider it for the Hero too when that's
  built.
- Display font: **approved — Fredoka**, alongside Geist Sans. See
  [08_TYPOGRAPHY.md](./08_TYPOGRAPHY.md).
- Contact form: **approved — opens WhatsApp chat** with the form
  content, consistent with the cart checkout pattern (not `mailto:`).
- Contact email/phone/address: **placeholder**, marked `TODO` in
  `lib/constants.ts`.

- **Blog cover images** (2026-08-02): the owner added
  `blog1.jpeg`, `blog2.webp`, `blog3.jpg` to `/public/images` for use
  as blog post covers.
  - `blog2.webp` (mom + daughter painting) → used for "How to Be Your
    Toddler's First Learning Coach."
  - `blog3.jpg` (girl writing with colored pencils) → used for
    "Phonics at Home: A Gentle Starting Point."
  - `blog1.jpeg` shows a visible third-party school logo ("Bachpan
    Play School") on the child's uniform, plus a smart/audio pen
    device. Attempted to patch out the logo three ways (blur, and two
    clone-stamp attempts using different donor patches of shirt
    fabric) — all three left visible artifacts (a smudge, a wrong-color
    patch, a ghosted double-exposure), so none were used. Flagged the
    tradeoff to the owner, who **chose to accept the small visible
    logo and use the photo unedited** rather than keep the generated
    cover. Now used as-is for "Screen-Free Summer Activities for
    Toddlers." Revisit only if a replacement/pre-edited photo shows up
    later — the owner has already made the call, no need to re-raise
    this.
  - `BlogPost.coverImage` is now optional — `BlogCover`
    (`components/ui/BlogCover.tsx`) renders the real photo when
    present, otherwise falls back to `BlogCoverArt`.
- **About/Contact page hero images** (2026-08-02): the owner asked to
  use the remaining unused images
  (`summer-class-hero-image.png`, `Parent-Coach-hero-Image.gif`,
  `phonics-for-hom-hero-1.gif`, `MiniMakersClubSliderImg.png`) as hero
  banners on `/about` and `/contact`. Two of the four were salvageable
  by cropping; two were not:
  - `Parent-Coach-hero-Image.gif` → its "NEW LAUNCH" badge and
    decorative squiggles all sit in the transparent margin *outside*
    the photo's organic blob shape, so a rectangular crop through the
    middle avoids them entirely. Cropped to
    `public/images/about-hero-parent-coach.png` (800×620, from the
    1080×1080 source at x:150 y:250), used in `AboutHero`
    (`components/sections/AboutHero.tsx`).
  - `summer-class-hero-image.png` is a 4-panel collage; the
    "LIVE CLASSES"/"PERSONALIZED CLASSES" panel has its text baked
    directly across the child's body and can't be cropped clean, but
    the bottom-left panel (boy coloring) only had its
    "LIMITED SPOTS AVAILABLE" banner and the "+898" avatar bubble
    intruding from the edges. Cropped to
    `public/images/contact-hero-boy-coloring.png` (440×320, from the
    1080×1080 source at x:115 y:550), used in `ContactHero`
    (`components/sections/ContactHero.tsx`).
  - `phonics-for-hom-hero-1.gif` (shows a competing product box,
    "Skill Boosters PHONICS EDITION") and `MiniMakersClubSliderImg.png`
    (visible Lacoste logo on the child's shirt) were **not** used —
    in both, the problem element runs through the main subject rather
    than sitting in a marginal/croppable area, so there's no clean
    rectangular crop that keeps the subject and loses the issue.
    Still unused; revisit if the owner wants them for a future page
    and can accept cropping down to a much tighter, subject-only
    region (likely losing most of the frame), or has a replacement
    photo.
  - Original source files are untouched; the new files are cropped
    derivatives, following the same pattern as the navbar logo crop.

## Product catalog replaced with real products (2026-09-15)

The 6 placeholder workbooks (`book-1.jpg` … `book-6.png`) were removed
entirely and replaced with the 5 real products the owner added to
`public/products/`: `weekly-calendar.png` and 4 theme workbooks split
by letter range (`theme-workbook-a-f.png`, `-g-m.png`, `-n-t.png`,
`-u-z.png`). Per the owner, only the calendar and Theme Workbook A–F
are currently available; the other three theme workbooks are
`comingSoon: true` (see [15_DATA_STRUCTURE.md](./15_DATA_STRUCTURE.md))
and show a "Coming Soon" tag with a WhatsApp notify-me CTA instead of
Add to Cart. All 5 cover images are 1103×1426px (~0.7735 ratio, close
to US Letter) — `ProductCard` and `ProductGallery` both use an exact
`aspect-[1103/1426]` container so `object-cover` never crops them.

`/shop/[slug]` product detail pages were also built at the same time
(previously deferred, see the old site-map note this replaces) —
gallery, price/CTA panel, highlights, full description, and related
products, statically generated via `generateStaticParams`. Prices are
still placeholder/TODO.

## Open items still to revisit with the user

1. A replacement photo for the "Screen-Free Summer Activities" blog
   post cover, if the owner wants a real photo instead of the
   generated cover treatment (see blog cover note above).
2. Hero and About sections still float 4 of the old placeholder book
   covers (`book-1.jpg`, `book-2.jpg`, `book-4.jpg`) as decorative
   images with alt text referencing the old fictional product names
   (e.g. "Alphabet Tracing Workbook cover") — these are standalone
   decorative assets, not wired to `lib/data/products.ts`, so they
   were left untouched during the product catalog replacement above.
   Flag to the owner: swap them for real product covers, or leave as
   generic decoration?

## Logo replaced (2026-10-07)

The owner supplied a new logo (`Logo_PNG.png`, 3786×1662 with transparent
padding). It was trimmed to its alpha bounding box and resized to 1000×246
(~4.06:1) as `public/images/easytoddlerday-logo.png`, which replaces the old
`easytoddlerday-logo-cropped.png` and `easytoddlerday-removebg.png` (both
deleted; the colour values sampled from the original are recorded in
[07_COLOR_SYSTEM.md](./07_COLOR_SYSTEM.md)). Used in the Navbar, Footer and
Organization JSON-LD. The favicon (`app/icon.tsx`, `apple-icon.tsx`) and
`ogImage.jpg` were intentionally left unchanged. `CONTACT_EMAIL` is now
`easytoddlerday@gmail.com`; the phone number is still a placeholder.

## Founder story added to /about (2026-10-11)

The owner supplied her own first-person story ("Why I Made This" — ex-engineer,
stepped away from work after her son was born, started making worksheets for
him around age 2½, her engineering instinct turned them into a structured
26-week programme). It replaces the `// TODO: personalize with the real founder
story` marker that was sitting in `app/about/page.tsx`.

Implementation notes:

- Content is **verbatim hers** — it lives in `lib/data/creatorStory.ts` per the
  "`lib/data/*` is the single source of truth" rule, not inline in the
  component. Edits there should be formatting only; the voice is the asset.
- Rendered by `components/sections/CreatorStory.tsx`, placed between the
  Play/Learn/Grow values grid and the closing CTA so the CTA still comes last.
  It sits *outside* the page's `max-w-4xl` body container because it brings its
  own section padding and `Blob` accent; the first container's bottom padding
  was dropped to avoid doubling up with the section's `py-20`.
- `BlogContent`'s private `renderInline` (`**bold**` parser) was **extracted**
  to `components/ui/RichText.tsx` and both components now import it, rather
  than copy-pasting the regex — per the "no component duplicates logic" rule in
  [14_FOLDER_STRUCTURE.md](./14_FOLDER_STRUCTURE.md).

### Still to resolve with the owner

1. **No photo of Sneha exists.** `public/images/sneha.webp` is the testimonial
   avatar for a *customer* ("Divyanka's Mom") and must not be reused as the
   founder's portrait. `signature.portrait` in `creatorStory.ts` is left unset
   and the component renders the portrait only when it's present, so dropping
   a real photo in and setting that one field is all that's needed.
2. **The older About intro copy now contradicts her story.** The paragraph
   above the values grid still says the brand "started with a simple
   frustration: most 'educational' products for toddlers were either screens in
   disguise or worksheets designed for kids twice their age" and is written as
   "we". That was invented placeholder copy from the initial build, and it now
   sits on the same page as the real, different origin story. Left in place
   rather than silently deleted — flag to the owner: cut the invented origin
   paragraph (the second one, about *how* the workbooks are built, still reads
   fine and is compatible), or reword it to lead into Sneha's story.
3. The story is only on `/about`. The homepage has a condensed `About` section;
   adding a short teaser there linking through to `/about` is an option, but
   the homepage section order in
   [03_INFORMATION_ARCHITECTURE.md](./03_INFORMATION_ARCHITECTURE.md) is
   described as deliberate, so it wasn't changed unasked.

## Updates (2026-10-26)

### 1. Business Contact & Address
- Official contact phone & WhatsApp number confirmed: `+91 7020234880` (`WHATSAPP_NUMBER = '917020234880'`).
- Official business address confirmed: `Pune, MAH, INDIA`.
- Displayed across `constants.ts`, Contact section (`components/sections/Contact.tsx`), Contact page (`app/contact/page.tsx`), and JSON-LD schema (`app/layout.tsx`).

### 2. Pricing Updates
- `Theme Workbook (Week A–M)` (`toddler-workbook-a-m`) price set to `₹199` (digital PDF).
- `Weekly Learning Calendar — Level 1` (`weekly-learning-calendar`) is `₹999`.
- `Calendar + Theme Workbook Bundle` (`calendar-workbook-bundle`) is `₹1,099`
  (raised to `₹1,149` on 2026-12-14 — see below).

### 3. "What's your toddler going to explore?" (Explore Section)
- **Grid Layout**: Replaced the horizontal scrolling carousel with a clean responsive grid showing 2 rows of 6 cards each on desktop (`lg:grid-cols-6`), with 2/3/4-col fallbacks on mobile/tablet.
- **Card proportions**: Compact square artwork container, streamlined padding (`p-2 sm:p-2.5`), balanced font sizing, and uniform title baseline across all cards.
- **Interactive Detail Modal**: On-click card expansion opening a modal dialog displaying high-resolution artwork, category badge, untruncated description, weekly focus details, close button (X), and Previous/Next navigation controls with keyboard shortcut support (Escape, ArrowLeft, ArrowRight) and background scroll lock.

### 4. Shop & Product Detail Layout
- **14" Laptop Fit**: Scaled product image and spacing so the entire product gallery, purchase panel, and checkout actions fit comfortably without requiring initial vertical scroll on standard 1366×768 / 1283×643 viewports.
- **Horizontal Thumbnails**: Relocated sample gallery previews from a vertical left-column rail to a horizontal rail directly beneath the main product image.
- **Share Button**: Added a dedicated "Share" button adjacent to "Add to Cart" with slow liquid sweep UI on hover and Web Share / clipboard fallback.
- **Shop Page Cards**: Enabled compact cards on `/shop` displaying all 4 core products within a single viewport on 14" laptops.
- **Product Details Copy**: Populated exact bulleted highlights, about descriptions, and disclaimers for Bundle, Calendar, Theme Workbook, and Free Activity Sheets.

### 5. About Page Simplification ("Meet the Creator")
- Completely removed placeholder hero text, the generic frustration origin paragraphs, and the "Play / Learn / Grow" value cards from `/about`.
- Streamlined `/about` to focus entirely on **"Meet the Creator"** (`components/sections/CreatorStory.tsx`), displaying the photo of the mother and toddler with playful decorative blobs alongside Sneha's narrative story and closing shop CTA.


## Bundle price raised to ₹1,149 (2026-12-14)

- `calendar-workbook-bundle` `price` changed from `1099` to `1149` in
  `lib/data/products.ts`. `compareAtPrice` stays `1998` (the strike-through
  now shows ~42% off instead of ~45%), and the promo banner's "up to 40% off
  bundle" (`PROMO_BANNER` in `lib/constants.ts`) is still accurate, so both
  were left as they were, with the owner's agreement.
- Carts in `localStorage` used to keep the price an item had when it was
  added, so visitors who had the bundle in their cart before this deploy
  would still have seen, and sent on WhatsApp, ₹1,099. `CartProvider` now
  refreshes saved lines from the current catalog on load — see
  [16_CART_ARCHITECTURE.md](./16_CART_ARCHITECTURE.md). Future price changes
  need only the `products.ts` edit.
