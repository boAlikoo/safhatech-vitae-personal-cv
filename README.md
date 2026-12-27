# VITAE | Personal CV

VITAE is a bilingual (English and Arabic) digital CV for everyday professionals such as accountants, teachers, engineers, nurses, administrators and recent graduates. It reads like a well-set printed CV. It uses an editorial serif for names and headings, a clear career timeline, and calm ice-blue, sky and sand sections on a deep slate base.

It uses the same data files, validation and content rules as the Safhatech Personal Portfolio master (`Products/Personal-Portfolio-Website`). Only the design is new. The sample person, Rana Fakhoury, is fictional, as are her employers, schools and sample certifications. Her contact fields are left empty on purpose.

## Features

- An introduction with the name, professional title, a short summary, and actions to download the CV and get in touch. A small fact card next to the portrait shows the current role, location and languages, taken from the CV data.
- Numbered chapters: about, experience, education, skills and languages, and certifications. Achievements, services and projects are optional and controlled in `settings.json`. Projects come last as a compact list, so they never take over the CV.
- On desktop, a sticky side index shows which chapter you are reading and keeps the CV download in reach.
- A career timeline. Each entry shows its years, role, organisation, place and duties. The current role is marked, and the line draws down as you scroll.
- Skills grouped by their optional `category`, with no percentage bars. Languages appear in a simple table with their levels.
- Project dialogs that work with the keyboard and return focus when closed. The project image grows into the dialog where the browser supports View Transitions.
- Full English and Arabic content with a right-to-left layout. The visitor's language choice is remembered.
- A print stylesheet: printing the page gives a clean CV without the menu or buttons.
- A skip link, visible focus states, 44px touch targets and a full-screen mobile menu that closes with Escape.
- Motion only runs when the visitor has not asked for reduced motion.

## Start locally

Use Node.js 22 or newer in this folder.

```sh
npm ci
npm run dev
npm run validate
npm test
npm run lint
npm run build
npm run preview
```

The project uses React, JSX, Vite, Tailwind CSS, Lucide React and native browser APIs, with no extra animation library. To deploy, use the Vite preset on your static host, build with `npm run build` and publish `dist/`. The site is a single page with anchor links, so it needs no route rewrites or environment variables.

| Path | Purpose |
| --- | --- |
| `src/data/` and `src/locales/` | Content, settings, theme and interface translations (same schema as the master) |
| `src/App.jsx`, `src/components/Sections.jsx` and `src/index.css` | VITAE design |
| `src/utils/content.js` and `src/utils/validate.js` | Content rules and validation (unchanged from the master) |
| `src/utils/motion.js` | Scroll reveals and scroll-linked CSS variables (design only, no content) |
| `public/` | Local WebP photos, PDF CV, favicon and licensed fonts |
| `scripts/` and `tests/` | Build-time asset validation and Node tests |

See the [Customization Guide](CUSTOMIZATION_GUIDE.md) and [Data Structure](DATA_STRUCTURE.md).

## Image and font sources

The photos are from Pexels. They were resized and converted to WebP, and are used under the [Pexels license](https://www.pexels.com/license/). The people in the photos are not the fictional people described.

| File | Pexels photo ID |
| --- | --- |
| `portrait.webp` | 10041272 |
| `office-desk.webp` and `share.webp` | 6779567 |
| `month-end-close.webp` | 7654129 |
| `erp-migration.webp` | 8297221 |

The fonts are Newsreader (headings), Public Sans (body) and IBM Plex Sans Arabic (Arabic). They are hosted locally under the SIL Open Font License, and the license texts are in `public/fonts/`.

The CV in `public/documents/` is a placeholder PDF. Replace it with the customer's real CV before delivery.

## GitHub (prepared, not published)

- Repository: `safhatech-vitae-personal-cv`
- Owner: `boAlikoo`
- Visibility: public
- Branch: `main`

Nothing has been pushed or deployed. `.gitignore` excludes `node_modules/`, `dist/`, `.env*` and `.vercel/`. `.gitattributes` keeps the PDF CV byte-for-byte.
