# Portfolio schema version 1

`src/data/settings.json` declares `schemaVersion: 1`. IDs are unique per collection, lowercase kebab-case and stable across revisions. All visible copy uses `{"en":"English","ar":"العربية"}`, except `initials` and date strings. Optional arrays may be empty. Standard application data lives in `src/data/`.

| File | Structure |
| --- | --- |
| `profile.json` | Required ID and initials, bilingual name, headline, headlineStrong, headlineAccent, intro, contactHeading, contactAccent and contactIntro. Bio is an array of bilingual paragraphs. Location, interests, portrait and aboutPhoto are optional. Portraits use the image shape below. |
| `profile.json` contact, CV and metadata | Contact object contains optional email, phone, whatsapp, linkedin, github and instagram strings, plus optional additional array of id, bilingual label and HTTPS url. CV is null or a local PDF path and download filename. Metadata has bilingual title and description, local image and favicon paths. |
| `projects.json` | Array of id, bilingual title, category, summary, description, required cover, optional images and bilingual skills, optional HTTPS liveUrl and githubUrl, boolean featured, visible and demo, integer order. |
| `experience.json` | Array of id, bilingual position, organization and description, optional location and bilingual responsibilities, start and end years. |
| `education.json` | Array of id, bilingual institution, degree and field, optional description, start and end years. |
| `skills.json` | Array of id, bilingual label and optional bilingual category, kind technical or professional, and integer order. |
| `certifications.json`, `achievements.json`, `languages.json`, `services.json` | Arrays of id, bilingual title and optional bilingual description. The template renders these in file order. |
| `settings.json` | Schema version 1, defaultLanguage en or ar, secondaryAction cv/contact/none, boolean copyright and demo, and boolean section flags. |
| `theme.json` | Six-digit hex colors for background, secondary, primary, paper, accent, text, muted and border. CSS strings headingFont, bodyFont, arabicFont, contentWidth and gutter. |
| `src/locales/en.json` and `ar.json` | Matching dictionaries of interface strings. |

An image object contains `src`, bilingual `alt`, and positive integer `width` and `height`. The path starts with `/images/` and resolves under `public/`. CV paths start with `/documents/`. For example, `{"path":"/documents/rana-fakhoury-cv.pdf","filename":"Rana-Fakhoury-CV.pdf"}`.

Experience and education use string years such as `"2022"`. Use `null` for an ongoing end date. Defaults for absent optional images and links are hidden. A false section flag or empty array hides the respective section and navigation link. Visible projects sort by featured status and order. The contact section may show a fictional-demo explanation when no links are configured.

Future templates and the local Customization Studio should preserve the JSON shape and IDs. Validate edited files with `npm run validate` and rebuild the independent customer copy to publish changes.
