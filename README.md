# Portfolio: yaaazid.github.io

Static site (built from the Astro "Snapline" template, served by GitHub Pages). Page URLs never change.

```
/
├── index.html              Home
├── about/ work/ journal/   Section pages (work/<project>/, journal/<article>/ are detail pages)
├── contact/ thank-you/     Contact card and form confirmation
├── privacy/ terms/ 404.html
├── assets/
│   ├── css/
│   │   ├── fonts.css           @font-face
│   │   ├── base.css            tokens, reset, typography, buttons, sections
│   │   ├── header.css  header-glass.css      top bar and floating glass navbar
│   │   ├── dock.css    dock-glass.css        bottom dock
│   │   ├── footer.css  footer-links.css      footer
│   │   ├── overrides.css       phone tweaks and late fixes (must stay last)
│   │   └── pages/              sections.css (home, about, journal, work), contact.css
│   ├── js/
│   │   ├── layout/    on every page: dock, navlens, palette, promo, resume
│   │   ├── effects/   cursor and background effects: dots, selbox, frame, resize
│   │   ├── pages/     home/ journal/ contact/: scripts for one page only
│   │   └── _archive/  not loaded anywhere (chat.js)
│   └── fonts/         web fonts (inter/ only for the archived chat.js)
└── media/
    ├── profile/ projects/ training/ logos/ resume/ emoji/ flags/ trip/
    └── resume.pdf     kept at this URL because it is linked from outside
```

Load order matters for CSS: the files in `assets/css/` are linked in the order above.
After changing a CSS or JS file, bump its `?v=N` in the HTML files that load it so browsers fetch the new copy.
