# Developer Portfolio Template

A clean one-page portfolio you can make your own by editing a single file, `portfolio.json`. No build step, no framework: fork it, change the JSON, and turn on GitHub Pages.

**Live demo:** https://itsmefaijas.github.io/dev-portfolio-template/

## Features

- Hero with initials avatar, title and links
- About, skills, projects (with tag filters) and experience sections; leave any section out and it disappears
- Light and dark mode (follows your system, remembers your choice)
- Print-friendly: "Print / save as PDF" gives you a tidy one-page CV
- Safe by design: every value is escaped, and only `https://` and `mailto:` links are allowed
- Friendly error messages when `portfolio.json` has a mistake

## Make it yours

1. Fork this repository (or use it as a template).
2. Edit `portfolio.json`:

```json
{
  "name": "Your Name",
  "title": "What you do, in one line",
  "about": "A few sentences about you.",
  "links": [{ "label": "GitHub", "url": "https://github.com/you" }],
  "skills": ["JavaScript", "CSS"],
  "projects": [{ "name": "Project", "text": "What it does", "url": "https://github.com/you/project", "tags": ["web"] }],
  "experience": [{ "when": "2026", "what": "Role", "where": "Company", "text": "What you did" }]
}
```

3. In Settings → Pages, deploy from the `main` branch. Your site is at `https://<you>.github.io/<repo>/`.

## Run locally

Serve the folder (for example `npx serve`) so `portfolio.json` can load. Tests: `node --test`.

## License

MIT © Faijas Thacharakkal
