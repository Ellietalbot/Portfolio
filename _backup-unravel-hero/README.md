# Ellie Talbot — Portfolio

Built like a quiet title sequence: warm off-white and near-black "scenes",
one idea at a time. Type is small and lowercase, with wide-tracked capitals
and one extra-wide display face (Archivo at 125% width) paired with Figtree.
Color lives in dots, rings and ribbons, and is never behind text, so every
text color passes WCAG AAA contrast. The pairs are listed at the top of
`css/base.css`.

Open `index.html` in a browser (or use VS Code's Live Server).

## Pages
| File | What it is |
| --- | --- |
| `index.html` | Hero poster, selected work, "How I work" principles |
| `projects.html` | All work, filterable by status |
| `about.html` | Intro + photo story, beliefs, experience, education, skills, toolkit |
| `ticketing-case-study.html`, `noka-case-study.html` | Case studies on one shared template: title, at a glance, six numbered chapters, next case study |

## Where things live
```
css/base.css         Design system: colors + contrast rules, type, buttons, nav, footer, motion
css/home.css         Homepage
css/projects.css     Work page
css/about.css        About page
css/case-study.css   Case study template (chapter rail, counts, before/after toggle,
                     results bars, personas, journey mood line, phones...)
js/case-study.js     Case study motion: chapter rail, count-ups, toggles, journey tabs
js/nav.js            Shared: mobile menu, scroll reveals, footer shapes, reading progress
js/projects-data.js  THE project list — edit this to add/publish projects
js/home.js           Work list + hover preview + poster parallax
js/projects.js       Work page cards + filter
js/about.js          Photo story + toolkit explorer
```

## Project covers
`images/cover-*.jpg` (1600 × 1100) are deliberately plain: the real project
screens in simple phone or browser frames, centered on one quiet ground
(#DDD8CA) with a soft shadow. No shapes, color or text. To add a project, make
a cover the same way and point its `image` at it in `js/projects-data.js`.

## Common edits
- **Add or publish a project:** edit `js/projects-data.js`. A project with
  `status: 'live'` and an `href` becomes a link; `featured: true` puts it on
  the homepage. `color` is one of red, blue, green, yellow, pink.
- **Colors:** only use the text/background pairs listed at the top of
  `css/base.css`. They're the ones that pass WCAG contrast.
- **Email / LinkedIn:** search the HTML files for `ellietalbot`.

## Motion
Each motion acts out something the page is saying:
- **Home, scene 1:** behind the name sits a big, loose knot of flat lines
  in the palette colors. One at a time, each line is pulled out by one end
  and winds its own loopy way off the page. "I like making things make
  sense." comes into focus as the knot empties, and the hero is left clean.
  Plays once per visit (about 5 seconds), so color is only behind the text
  briefly. The earlier dot-lattice version is saved in
  `_backup-lattice-hero/`.
- **Home, scene 2:** a spectrum ribbon draws itself through
  research → design → build as you scroll, and each step appears when the
  ribbon reaches it.
- **Home, scene 4:** three circles (people, design, code) slide together
  as you scroll, until they overlap.
- **Images** open from a circle (an "iris") as they come into view.
- **Headings** gather in from wide letter spacing, like a title card.
- **Work page:** a ring of dots spins into place, and the filter glides the
  cards into their new spots.
- **About page:** the belief band has slow drifting spectrum lines. They
  only run while the band is on screen.
- **Moving between pages** cross-fades (View Transitions API), and project
  titles morph into the case-study heading.

All of it turns off when the visitor's system asks for reduced motion.
With no JavaScript, all content still shows.

`css/theme.css`, `css/ticketing-case-study.css`, `css/noka-case-study.css` and `Folder.tsx` are left over from earlier versions and
aren't used by any page; they can be deleted.
