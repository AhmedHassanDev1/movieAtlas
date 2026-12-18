# Portfolio kit

| Path | What it is | In git |
| --- | --- | --- |
| `CASE_STUDY.md` | Written case study | yes |
| `screenshots/` | Images used by the README and deck | yes |
| `diagrams/` | Architecture, authentication and data model (SVG and PNG) | yes |
| `scripts/` | Capture, compose and diagram scripts | yes |
| `video/` | Editable Remotion project | source only |
| `presentation/` | Deck generator and PDF export | yes |
| `out/` | PPTX, PDF, MP4 and thumbnail | no |

## Rebuild

With the app running (web on 3200, API on 8200; set `DEMO_URL` to change), from the repository root. Capture
needs `server/.env` for the database and uses the installed Microsoft Edge. It creates a temporary account called
"Alex Rivera" and removes it afterwards.

```bash
node portfolio/scripts/capture.js desktop
node portfolio/scripts/capture.js mobile
cd portfolio/video && npm install && cd ../..   # fonts for the diagrams, Remotion for the video
node portfolio/scripts/compose.js
node portfolio/scripts/diagrams.js
```

Video, from `portfolio/video` (`npm run studio` to edit; scene lengths are in `src/timeline.json`):

```bash
cp ../../client/public/Movie_Logo.png public/logo.png
npm run audio
npm run render
npm run thumbnail
```

Deck, from `portfolio/presentation` (PDF export needs PowerPoint on Windows):

```bash
npm install
node build-deck.js
powershell -ExecutionPolicy Bypass -File export-pdf.ps1
```

## Licensing notes

- The score is synthesised by `video/make-audio.js`; it contains no samples.
- Inter is under the SIL Open Font License.
- Remotion is free for individuals and teams of up to three people; larger companies need a licence.
- Film artwork and data come from TMDB and belong to their owners. This product uses the TMDB API but is not
  endorsed or certified by TMDB.
