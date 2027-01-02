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
- Optional sections: numbers (stats), what I do (services), education, certificates, languages and a contact form that opens the visitor's email app
- A sticky menu of the sections you use, an optional photo, location, "open to work" badge and your own accent colour
- Projects can be featured (shown first, with a star), have a year, an image and separate live demo and source links; visitors can search and sort them
- "Edit this page": change the JSON in the browser, see the page update as you type, then download your new `portfolio.json`
- schema.org Person data is added for search engines

## Make it yours

1. Fork this repository (or use it as a template).
2. Edit `portfolio.json` (or press **Edit this page** on the live site, make your changes and download the file). Everything after `experience` is optional:

```json
{
  "name": "Your Name",
  "title": "What you do, in one line",
  "about": "A few sentences about you.",
  "links": [{ "label": "GitHub", "url": "https://github.com/you" }],
  "skills": ["JavaScript", "CSS"],
  "projects": [{ "name": "Project", "text": "What it does", "url": "https://github.com/you/project", "tags": ["web"] }],
  "experience": [{ "when": "2026", "what": "Role", "where": "Company", "text": "What you did" }],

  "accent": "#1e9fe6",
  "photo": "https://example.com/me.jpg",
  "location": "City, Country",
  "available": true,
  "email": "you@example.com",
  "stats": [{ "value": "25", "label": "projects" }],
  "services": [{ "icon": "🛠", "name": "Web apps", "text": "What you offer" }],
  "education": [{ "when": "2020", "what": "Degree", "where": "University" }],
  "certifications": [{ "name": "Certificate", "by": "Issuer", "year": 2025, "url": "https://example.com/cert" }],
  "languages": ["English", { "name": "Arabic", "level": "basic" }]
}
```

3. In Settings → Pages, deploy from the `main` branch. Your site is at `https://<you>.github.io/<repo>/`.

## Run locally

Serve the folder (for example `npx serve`) so `portfolio.json` can load. Tests: `node --test`.

## License

MIT © Faijas · AutoTechServe
