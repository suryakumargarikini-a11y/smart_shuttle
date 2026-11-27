# ShuttleSync — LPU Smart Mobility

**Less Waiting. More Moving.** ShuttleSync explores how time spent waiting for campus transport affects a student's day. Explore the research, inspect synthetic trip data, or select a shuttle on the simulated route map to see how arrival information could work.

An independent student research and technology demonstration at Lovely Professional University, Punjab, India. The campus map is a schematic redrawn from supplied LPU map references. Shuttle routes, schedules, vehicle positions, trips and personas are illustrative. The website has no official university service connection.

## Run locally

Use Node.js 20 or later. The static application and its build use no npm dependencies, private keys or runtime backend.

```sh
npm run build
python3 -m http.server 8080 --directory dist
```

Open [localhost:8080](http://localhost:8080). Windows users with the Python launcher can run `py -m http.server 8080 --directory dist`. Rebuild after editing source files. The build recreates `dist/`, so keep edits in `src/`.

## Explore the application

| Route | Experience |
| --- | --- |
| `/` | An illustrated campus field guide and links into the study |
| `/research/` | Research question, objectives and context |
| `/experience/` | Six-stage student journey and four interactive empathy maps |
| `/analytics/` | Filtered summary measures, eight charts, accessible data tables and synthetic CSV export |
| `/tracker/` | Deterministic routes, vehicle positions, stop selection, occupancy, ETAs and simulated alerts |
| `/survey/` | Twelve anonymous survey questions, consent, local receipt and personal CSV download |
| `/methodology/` | Proposed sampling, observation, hypotheses and limitations |
| `/solutions/` | Seven interventions, before-and-after scenarios and proposed evaluation targets |
| `/about/` | Project status, scope, privacy information and research references |

Shuttle AI answers questions using a local, topic-matched knowledge base. It works without an external AI service.

## Architecture

The source uses browser ES modules, HTML and CSS. Node's standard library builds nine directory-index pages from a shared template. Each receives its own title, description and canonical URL. The build also emits the sitemap and robots file. The static output can be served with ordinary HTTPS hosting and requires no server-side route rewriting.

| Source | Responsibility |
| --- | --- |
| `build.mjs` and `src/template.html` | Page generation, links and SEO metadata |
| `src/research.js` | Editorial content, personas, research sources and proposals |
| `src/analytics.js` | Seeded synthetic trip generation, filters, charts and CSV |
| `src/tracker.js` | Illustrative route coordinates, vehicle schedules, map controls and ETA calculations |
| `src/survey.js` | Local response lifecycle and knowledge-based assistant |
| `src/*.css` | Responsive layout, typography, chart and interaction styling |

## Data and privacy

The analytics generator creates 775 fictional trip records. Its CSV contains the active filter selection. A separate CSV on the survey receipt contains only the answers saved in the visitor's browser profile. Clearing site storage removes the response. The tracker uses a separate deterministic clock and illustrative routes. Its fleet cannot be joined to the synthetic trip dataset.

For study definitions, the synthetic data dictionary, planned evaluation and limitations, read [the research notes](docs/research.md).

## Testing

```sh
npm run build
npm run lint
npm test
```

For a manual release check, serve `dist/` and open each route directly. Apply and clear each analytics filter, compare chart tables with the filtered CSV, and check empty selections. Select vehicles from all three routes, pause or advance the simulation when available, and compare a vehicle's approach with its countdown. Submit an incomplete survey, navigate back, complete the form with consent, reload, export and delete the response. Check theme persistence, keyboard navigation, reduced motion and navigation at 375, 768, 1024, 1440 and 1920 CSS pixels.

Measure Lighthouse on the deployed origin if reporting performance or accessibility scores. Source checks and automated tests alone cannot establish WCAG conformance.

## Deploy to Vercel

In [Vercel’s new project dashboard](https://vercel.com/new), import the existing GitHub repository `suryakumargarikini-a11y/smart_shuttle`. Use the repository root (`./`), retain the settings in `vercel.json`, and select **Deploy**. The production branch is `main`. The build runs `npm run build` and publishes `dist`. No API keys are required.

The build uses the Vercel production domain for canonical URLs, sharing images and the sitemap. To use your own domain, set `SITE_URL` to its full HTTPS origin and redeploy.

## Sites deployment

1. Build the project and serve the exact output locally. Check asset paths and open a deep route directly.
2. Check the public origin specified in `build.mjs`. Set SITE_URL to the actual destination for any new host and rebuild so metadata and sitemap entries match.
3. For Sites, use this project's existing hosting metadata if present. Push the source commit, save a Sites version tied to that commit and deploy that version. Set access to public for this project.
4. Open the resulting HTTPS URL in a signed-out context. Check the home scene, a deep route, tracker, survey, sitemap and a shared image. Record the verified URLs and release results separately.

Static hosting stores no shared survey responses. A field deployment would need a separately approved collection workflow and an authorised transportation feed.
# smart_shuttle
