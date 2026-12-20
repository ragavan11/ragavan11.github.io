# Ragavan K — 3D Portfolio

A one-page portfolio site with a live 3D "data city" background (an animated 3D bar chart with a trend line), built with plain HTML, CSS and [Three.js](https://threejs.org/). It needs no build step and runs on [GitHub Pages](https://ragavan11.github.io/).

## What's on the page

| Section | Content |
|---|---|
| Hero | Name, rotating role titles, tagline, resume download, profile links, and the 3D scene |
| Impact | Four real numbers: 15% conversion lift, 35% → 12.6% MAPE, 53,508 rows automated, 300/300 values verified |
| About | Short summary and quick facts |
| Projects | Excel MIS and Power BI dashboards with galleries and PDF reports, Olist and InsightFlow case studies, AI Travel Planner and Friendly AI Chatbot |
| Skills | A draggable 3D tag sphere, plus the same skills grouped by job type |
| Journey | Certification, internship, B.E. and diploma |
| Contact | Email (with copy button), LinkedIn, GitHub, resume |

Additional examples include Fieldnote, Personal Job Agent and Workfield. Their public URLs are in the project cards in `index.html`.

[Browse the projects](https://ragavan11.github.io/#projects). The Excel, Power BI, travel planner and chatbot cards link to public repositories. Olist has an on-page analysis, and InsightFlow has an evaluation summary with its source kept private.

## Files

```
index.html            all page content (edit text here)
css/style.css         design, layout, mobile styles
js/config.js          EDIT ME: GitHub links for projects, hero roles, sphere words, gallery captions
js/main.js            menu, counters, scroll reveals, 3D card tilt, skills sphere, screenshot viewer
js/scene.js           the Three.js 3D background
assets/img/           project screenshots (mis = Project 1, bva = Project 2)
assets/docs/          resume and the two project PDFs
assets/favicon.svg    "RK" browser-tab icon
serve.py              local preview server (not needed on GitHub Pages)
.nojekyll             tells GitHub Pages to serve files as-is
```

## Preview on your PC

```powershell
py serve.py
```

Then open <http://localhost:5173>. Use `serve.py`, not `py -m http.server`, because on Windows the built-in server can send JavaScript with the wrong type and the 3D scene won't load.

## Common edits

- Add a verified public repository URL under `repos` in `js/config.js`. Match its key to a hidden `data-repo` link in `index.html`. Links with no configured URL stay hidden. For a project without public code, use an expandable `details` block.
- **Update the resume:** replace `assets/docs/Ragavan_K_Resume.pdf`, keeping the same file name.
- **Add a new project:** copy one `<article class="card ...">` block in `index.html` and edit the text.

## Built-in safeguards

- Respects the "reduce motion" setting: animations slow down or stop.
- If a browser can't run WebGL, the page falls back to a gradient background and everything still works.
- Fewer bars and particles are drawn on phones, and the 3D scene pauses when the tab is hidden.
- The phone number is deliberately left off the public site to avoid spam. Recruiters can reach him by email or LinkedIn, and the phone number is in the resume PDF.

## Credits

3D: Three.js (MIT), loaded from the jsDelivr CDN. Fonts: Inter and Space Grotesk (Google Fonts). Project data credits are on each project card.
