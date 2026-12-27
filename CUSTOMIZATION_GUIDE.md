# Customize a customer portfolio

1. Copy the complete `Source-Code/` folder into the customer’s independent project. Leave dependencies and build output behind, then run `npm ci`.
2. In `src/data/profile.json`, assign a unique lowercase ID such as `mira-studio`. Edit `initials`, `name`, `headline`, `headlineStrong`, `headlineAccent`, `intro`, `location`, `bio`, and the contact section wording. Bilingual objects always have `en` and `ar`.
3. Add a WebP portrait to `public/images/`. Set the actual dimensions and bilingual alt text in the portrait object. Use the same structure for `aboutPhoto`, or set either to `null`.
4. Edit `src/data/projects.json` to add, remove or reorder projects. Set `visible` to false to hide a project. Featured items sort first, then lower `order` values. Leave live and source links blank when they are unavailable. Mark fictional projects with `demo: true`.
5. In `src/data/experience.json` and `education.json`, add one object per entry. Use four-digit strings for years and `null` for the end of an ongoing entry. Entries sort newest-first. Use an empty array when a customer has no experience.
6. Edit `src/data/skills.json` and the optional files for certifications, achievements, languages and services. Assign unique IDs. In `settings.json`, enable each optional section you want. Empty sections stay hidden.
7. Put the CV in `public/documents/` and set `profile.cv` to `{"path":"/documents/mira-cv.pdf","filename":"Mira-CV.pdf"}`. Use `null` to hide the download. Review the PDF for private phone numbers, addresses and other details before publishing. Everything under `public/` is accessible to visitors.
8. Edit palette, fonts, width and gutter in `src/data/theme.json`. Replace local font files and the CSS in `public/fonts/` when changing typefaces. Include the appropriate licenses and test both scripts.
9. Edit both files in `src/locales/` for button, section and navigation labels. Use `settings.defaultLanguage` to choose the first-visit language. The visitor’s choice is stored under the profile ID.
10. Configure verified contact details under `profile.contact`. Write WhatsApp as digits including country code and telephone with a leading plus. Use HTTPS profile URLs. To add a link, append an entry with `id`, bilingual `label` and `url` to `additional`.
11. Update `profile.metadata` and the initial tags in `index.html` for browsers and crawlers. Use an absolute image URL in the Open Graph tag once the customer has a public domain. Set `metadata.favicon` and the HTML icon link to the same asset.
12. Run `npm run validate`, `npm test`, `npm run lint`, and `npm run build`. Preview with `npm run preview`. Check both languages, the portfolio dialog, CV download and contact links before deploying `dist/` for that customer.

### Example portrait

```json
{
  "src": "/images/mira.webp",
  "alt": { "en": "Portrait of Mira", "ar": "صورة ميرا" },
  "width": 1200,
  "height": 900
}
```

### Example project

```json
{
  "id": "mira-studio",
  "title": { "en": "Mira Studio", "ar": "استوديو ميرا" },
  "category": { "en": "Studio website", "ar": "موقع استوديو" },
  "summary": { "en": "A concise service showcase.", "ar": "عرض موجز للخدمات." },
  "description": { "en": "An accessible, image-led website.", "ar": "موقع سهل الاستخدام يركّز على الصور." },
  "cover": { "src": "/images/studio.webp", "alt": { "en": "Studio homepage", "ar": "صفحة الاستوديو الرئيسية" }, "width": 1200, "height": 800 },
  "images": [],
  "skills": [{ "en": "Design", "ar": "تصميم" }],
  "liveUrl": "",
  "githubUrl": "",
  "featured": true,
  "visible": true,
  "demo": true,
  "order": 1
}
```

Routine edits belong in JSON, assets or the initial metadata. The React files, validation and CSS implement the template and usually need no edits for a customer content update.

## VITAE design notes

Everything above still applies, because VITAE uses the master's data files. These notes explain how the VITAE design uses that data. VITAE is meant for any profession, so the sample content is a CV rather than a creative portfolio.

### Quick map: what to edit

| To change | Edit |
| --- | --- |
| Name, initials, professional title, summary, location, biography, interests | `src/data/profile.json` |
| Jobs (role, organisation, place, years, description, duties) | `src/data/experience.json` |
| Degrees and courses | `src/data/education.json` |
| Skills and their groups | `src/data/skills.json` (`category` sets the group; shown in `order`) |
| Languages and levels | `src/data/languages.json` |
| Certifications, achievements, services | Their JSON files, plus `settings.sections` to show or hide each one |
| Projects (optional) | `src/data/projects.json`, or remove them all to hide the section |
| Photos (portrait, about photo, project covers, share image) | WebP files in `public/images/`, then their `src`, `width`, `height` and `alt` in the JSON |
| CV | The PDF in `public/documents/`, and `profile.cv` (`file` and `filename`) |
| Contact details and social links | `profile.contact` (empty fields are hidden; with no links, the demo notice is shown while `settings.demo` is `true`) |
| Labels such as "Download CV" | `src/locales/en.json` and `src/locales/ar.json` |
| Colours, fonts, page width | `src/data/theme.json` |

### How the design uses the data

- **Professional title.** Below the name, `headline`, `headlineStrong` and `headlineAccent` are read as one sentence. The accent words get a sand highlight. Write a plain job title such as "Mathematics teacher and exam coordinator." rather than a slogan.
- **Summary.** `intro` is the short paragraph under the title. `bio` is the About chapter: the first paragraph is shown larger, and a last paragraph about the person's career goal works well.
- **Portrait and fact card.** `profile.portrait` appears on the right on desktop. A 4:5 photo works best. The fact card on it is built from the CV data: the current job (the experience entry with `end: null`), `location`, and the language names. If `portrait` is `null`, the introduction is text only and the location appears under the actions.
- **About photo.** `profile.aboutPhoto` appears next to the biography (4:3 works best). Set it to `null` to leave it out.
- **Timeline.** Experience is sorted newest first. An entry with `end: null` is marked as current. Keep `responsibilities` to two to five short duties.
- **Skills.** Skills with the same `category` are grouped under that heading. Skills with no category are listed first under no heading. There are no levels or percentage bars by design.
- **Opening actions.** `settings.secondaryAction` controls the two buttons. `cv` makes Download CV the main button and Contact secondary. `contact` puts Contact first as the main button. `none` shows only the CV button.
- **Chapters.** Chapter numbers (01, 02…) and the side index are worked out from the sections that are actually shown. Hiding a section renumbers the rest automatically.
- **Printing.** The page has a print style, so a visitor can print or save a clean CV straight from the browser. Still provide a real PDF in `profile.cv`.

### Theme colours in VITAE

| Key | Used for |
| --- | --- |
| `background` | Ice blue page background |
| `secondary` | Soft sky: introduction panel, skills and language sections |
| `primary` and `text` | Deep slate: headings, text, main buttons, contact band, mobile menu |
| `accent` | Ocean blue: chapter numbers, timeline line and markers, links |
| `border` | Soft sand: title highlight, current-role marker, education panel, fine rules |
| `paper`, `muted` | White cards and dialog; secondary text |

Body text uses `text` and `muted`, so keep both dark enough for a contrast of at least 4.5:1 against `background` and `secondary`. `border` is only used for highlights and rules, never for text.

### Motion

The motion is in `src/utils/motion.js` and `src/index.css`, and needs no content changes. It is turned off automatically for visitors who ask for reduced motion.
