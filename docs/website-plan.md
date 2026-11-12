# Website plan: sections and pages

Status: proposal, 12 November 2026. Layout follows the reference site (pbkchannel.com) for now, with
H&H branding and our own text, images and videos.

## Principles

- **Six languages on every page:** Italian, English, Punjabi, Urdu, Hindi, Pashto. The language
  is in the URL (`/en/patente-b`, `/ur/patente-b`), so search engines index each language
  separately. Urdu and Pashto pages are mirrored right-to-left.
- **Server-rendered** (React Router SSR, already set up in `apps/web`) so pages load fast on phones
  and rank in Google.
- **Every page leads somewhere:** download the app, start a free quiz, or message us on WhatsApp.
- **Content comes from the database** where it exists (licences, chapters, questions), so the
  website and the apps always show the same thing.

## Navigation

Same order as the reference site:

`Home · Patente AM · Patente B · Patente C · Patente D · CQC · Learn Italian · Books · Apps`

Plus a language switcher, and `Login` (links to the dashboard).

## Pages

| Page                                       | Purpose                                                   | What it shows                                                                                                                                                                                                                                                        | Content source                                                      |
| ------------------------------------------ | --------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------- |
| **Home**                                   | Explain H&H in 5 seconds, send visitors to the app        | Hero with app screenshot and "Get started" button; licence tiles (AM, B, C, D, CQC); app features; teacher/team; student reviews; books; FAQ; latest articles; stats strip (students, pass rate)                                                                     | Your text, photos and numbers; licence data from the API            |
| **Patente AM / B / C / D** (one page each) | Rank for "patente B in Punjabi" etc.; explain the licence | What the licence allows; requirements (age, documents); exam format (questions, time, errors, already in `EXAM_RULES`); the official chapters with question counts; 10 free sample questions in the visitor's language; video lessons per chapter; button to the app | API (chapters, questions, exam rules); your videos and explanations |
| **CQC**                                    | Same, for professional drivers                            | Goods vs passengers, 70-question exam, chapter list, sample questions                                                                                                                                                                                                | API; your text                                                      |
| **Free quiz** (`/quiz/:licence`)           | Let visitors try before installing                        | A short timed quiz (10 questions) with answers explained in their language; at the end, "continue in the app"                                                                                                                                                        | API                                                                 |
| **Learn Italian**                          | Italian for foreigners (A0–A2), separate product          | Course overview by level, sample lessons, link to the course in the app                                                                                                                                                                                              | Your course content (new; we build the lesson format)               |
| **Books**                                  | Sell translated study books                               | Book cards (AM/B, C/D, CQC, Italian) with cover, languages, price, "Order on WhatsApp"                                                                                                                                                                               | Your books, covers and prices                                       |
| **Apps**                                   | Get the app installed                                     | Store badges (App Store, Google Play), features, screenshots, plans and prices                                                                                                                                                                                       | Ours, once the apps are published                                   |
| **Blog / Guides**                          | Search traffic and trust                                  | Articles such as "How to get Patente B in Italy as a foreigner", per language                                                                                                                                                                                        | Your articles (we build the blog engine)                            |
| **About / Contact**                        | Trust and conversion                                      | Who you are, office address, WhatsApp, email, map                                                                                                                                                                                                                    | Your details                                                        |
| **Legal**                                  | Required in Italy/EU                                      | Privacy policy (GDPR), cookie policy, terms of sale                                                                                                                                                                                                                  | Needs a lawyer's text                                               |

## Build order

1. **Foundation:** layout, navigation, footer, language switcher with RTL, H&H brand styles,
   language-prefixed routes and SEO tags (titles, descriptions, `hreflang`, sitemap).
2. **Licence pages + free quiz:** the pages that bring visitors and run on content we already have.
3. **Home:** assembled from the sections above.
4. **Apps, Books, Contact, Legal:** mostly static pages.
5. **Learn Italian and Blog:** need new content formats and your material.

## What I need from you

- **Brand content:** hero text, teacher/team photos and bios, student reviews (with permission),
  office address, WhatsApp number, prices for apps and books.
- **Books:** do you have your own translated books to sell? Covers, languages and prices.
- **Learn Italian:** do you have course material, or should we plan it from scratch?
- **Videos:** will your instructor record lessons per chapter? They go on the licence pages and in the app.
- **Domain:** which domain the site will use (e.g. hhpatente.it).
