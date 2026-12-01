# AYUSHVERSE — The Next Evolution

The personal portfolio of **Ayush Amol Navale**, an Information Technology student at MIT Academy of Engineering (MITAOE), Pune, on the Artificial Intelligence track.

A cinematic, single-page site built with plain HTML, CSS and JavaScript. No framework, no build step, no backend. Every project, certificate, date and link shown on the page comes from the portfolio's real material.

**Live site:** [symbiotex01.github.io/ayushverse](https://symbiotex01.github.io/ayushverse/)

---

## Design

- Pure black, metallic silver, white highlights and deep crimson.
- Archivo for editorial sans-serif type, Instrument Serif for italic accents, JetBrains Mono for interface labels.
- A loader, kinetic hero, canvas particle constellation, custom cursor, magnetic controls, scroll reveals, a pinned horizontal project archive, an interactive technical arsenal, a scroll-aware timeline, certificate filters and a native dialog lightbox.
- Desktop, laptop, tablet and phone layouts. No horizontal page overflow.
- Motion is progressive: `prefers-reduced-motion` disables pinning, parallax, particles and reveal transitions. Content is fully visible without JavaScript.

## Stack

- HTML5 with semantic landmarks, skip link and accessible controls.
- CSS custom properties, Grid, Flexbox, `clamp()`, scroll snap and native `<dialog>`.
- Vanilla JavaScript modules loaded in order; no bundler or package install.
- [GSAP 3.13.0](https://gsap.com/) and ScrollTrigger, vendored in `vendor/` for the pinned project rail and subtle hero parallax.
- Canvas 2D for the hero particle network.
- IntersectionObserver for reveals, plus a fallback that shows all content immediately.
- Google Fonts with local fallbacks.

## Structure

```text
ayushverse/
├── index.html               # All page content, dialogs and inline SVG symbols
├── css/
│   ├── core.css             # Tokens, reset, loader, navigation, buttons, dialogs
│   ├── sections.css         # Section layouts, project cards, arsenal, certificates, footer
│   ├── motion.css           # Keyframes, split-text reveals, microinteractions, reduced motion
│   └── responsive.css       # Breakpoints, mobile menu, compact layouts, print styles
├── js/
│   ├── config.js            # Real profile and project data; pending-link policy
│   ├── core.js              # Loader lifecycle, navigation, menu focus trap, clock
│   ├── motion.js            # Split headings, reveals, timeline, GSAP pinned archive
│   ├── cursor.js            # Custom cursor and magnetic interactions
│   ├── particles.js         # Hero canvas constellation
│   ├── components.js        # Arsenal, project/certificate dialogs, filters, copy, sound
│   └── github.js            # GitHub API, cache, repository cards, contribution graph
├── vendor/                  # GSAP and ScrollTrigger
└── assets/
    ├── images/              # Portrait, optimized variants and Open Graph cover
    ├── certificates/        # 14 certificate PDFs and preview thumbnails
    ├── documents/           # Datathon record
    ├── projects/            # Campus Compass working browser demo
    └── icons/               # Favicon
```

## Content and honesty rules

- The page contains **six project files** and **fourteen certificate records**.
- Project links only become live when a real destination exists. Unpublished repositories and demos are visibly marked **pending** rather than pointed at placeholder URLs.
- No LinkedIn URL is invented; contact uses the real email address, GitHub profile and Pune/MITAOE location.
- GitHub numbers and repositories are read from the public GitHub API. If the request fails, the interface says so and falls back to a direct profile link.
- The contribution chart is loaded from `ghchart.rshah.org`; if it is unavailable, the graph is hidden and the GitHub profile remains accessible.

## Run locally

Serve the folder over HTTP so the GitHub API and fonts behave normally:

```bash
python -m http.server 8000
# then open http://localhost:8000
```

Opening `index.html` directly also works, though the GitHub API may be rate-limited or blocked depending on the browser.

## Deploy with GitHub Pages

The repository is already configured for GitHub Pages from the `main` branch root:

1. Push the files to `main`.
2. In **Settings → Pages**, choose **Deploy from a branch**.
3. Select `main` and `/ (root)`.
4. The site publishes at `https://symbiotex01.github.io/ayushverse/`.

All asset paths are relative, so the site works from the repository sub-path. A `.nojekyll` file is included so Pages serves the files as-is.

## Accessibility and resilience

- Skip link, semantic section headings, visible focus states and keyboard-operable tabs, dialogs, filters and project rail.
- The mobile menu traps focus, closes on `Escape`, restores focus on close and releases focus when resized to desktop.
- Project and certificate dialogs use native `<dialog>` with labelled close controls.
- The project rail can be scrolled natively with touch, trackpad or keyboard arrows; the pinned desktop version falls back to native scrolling when motion is reduced or GSAP is unavailable.
- The loader has timed safety unlocks so a slow network cannot trap the page.
- Sound is off by default and opt-in; the preference is stored locally.

## Credits

- GSAP and ScrollTrigger: GreenSock, standard no-charge license.
- Fonts: Archivo, Instrument Serif and JetBrains Mono via Google Fonts.
- All personal content, project records and certificate documents belong to Ayush Amol Navale.
