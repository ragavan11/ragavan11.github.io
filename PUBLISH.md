# Update the portfolio on GitHub Pages

The [portfolio](https://ragavan11.github.io/) is served from this repository. Keep `index.html` and `.nojekyll` at the root and preserve the paths under `assets/`, `css/` and `js/`.

## Before publishing

1. Run `python serve.py` from the repository root and open [the local preview](http://localhost:5173/#projects).
2. Check the MIS and Power BI reports, both galleries and the resume PDF. Verify the spelling and case of each asset path.
3. Open the Olist and InsightFlow summaries using the keyboard or a pointer. Keep private code and data out of the public site.
4. Check that each `data-repo` link matches a public URL in `js/config.js`. Verify each destination while signed out. Update the version on the config script URL in `index.html` when changing the project links.

## After publishing

Commit the reviewed changes to `main` and check the latest [Pages deployment](https://github.com/ragavan11/ragavan11.github.io/actions). When it succeeds, open the [live projects section](https://ragavan11.github.io/#projects) and confirm the links, case studies and gallery controls still work.
