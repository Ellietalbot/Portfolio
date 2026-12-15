# Ellie Talbot — Portfolio

Built like a quiet title sequence: warm off-white and near-black "scenes",
one idea at a time. Type is small and lowercase, with wide-tracked capitals
and one extra-wide display face (Archivo at 125% width) paired with Figtree.
Color lives in dots, rings and ribbons, and is never behind text, so every
text color passes WCAG AAA contrast. Color is always flat or printed like a
risograph, never a gradient: the logo, the case-study signature, the About
mom/dad circles use the `.riso` look (inks that multiply
where they overprint, plus a paper-grain mask), and small UI (underlines,
the reading-progress bar, the chapter rail) uses plain flat palette colors. The pairs are listed at the top of
`css/base.css`.

Open `index.html` in a browser (or use VS Code's Live Server).

## Pages
| File | What it is |
| --- | --- |
| `index.html` | Hero poster, selected work, "How I work" principles |
| `projects.html` | All work, filterable by status |
| `about.html` | Hello + portrait, timeline (how I got here), belief, how I work, fluent in both (skills + toolkit), off the clock |
| `ticketing-case-study.html`, `noka-case-study.html`, `safewalk-case-study.html` | Case studies on one shared template: title, at a glance, six numbered chapters, next case study |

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
js/home.js           Hero knot-to-sentence, work list, Venn
js/hero-glyphs.js    Letter outlines for the hero sentence (generated)
js/projects.js       Work page cards + filter
js/about.js          Timeline line, tool explainers, photo strip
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
- **Email / LinkedIn:** search the HTML files for `ellie.lou.talbot@gmail.com` and `elliebaumgart`.

## Motion
Each motion acts out something the page is saying:
- **Home, scene 1:** a loose knot of lines, printed like a risograph (red,
  blue and pink inks that overprint, slightly off-register, with paper
  grain), covers the hero: one line per letter, woven into one loose tangle. Reading left to right, each
  line travels to its letter of ELLIE TALBOT and draws it the way a hand
  would (the line is as wide as the letter's strokes, so it fills the shape
  as it goes) while the rest of the line, 7 times longer than needed
  (`LONG`), compresses into the letter at exactly the rate the letter
  fills; then the letter turns black. All eleven lines weave into one loose, loopy tangle. The pen paths for E, L, I, T, A,
  B and O are in `penPath()` in `js/home.js`. Then the real name takes
  over and "I like making things make sense." and "See the work" fade in.
  Letter shapes live in `js/hero-glyphs.js` (Archivo 700 at 125% width);
  if the name or its font changes, that file needs regenerating, and until
  then the hero just shows without the animation. Plays once per visit
  (about 8 seconds). Earlier versions are in `_backup-unravel-hero/`
  (including `home-sentence-pour.js`, which poured into the sentence, and
  `home-name-glass.js`, which filled the name like a glass) and
  `_backup-lattice-hero/`.
- **About, what I believe:** two riso circles (minimalist mom / functional
  flows in blue, designer dad / beautiful visuals in red) slide together as
  you scroll, and their overprint is labeled "me".
- **About:** the portrait opens up from the bottom of its arch. The timeline line fills with each
  stretch's color as you scroll, lighting each year as its dot passes the
  reading line. In "How I work" each step's number darkens as you reach it.
  The previous About page is in `_backup-about-before-redesign/`.
- **Home, scene 4:** three circles (people, design, code) slide together
  as you scroll, until they overlap.
- **Images** open from a circle (an "iris") as they come into view.
- **Headings** gather in from wide letter spacing, like a title card.
- **Work page:** a ring of dots spins into place, and the filter glides the
  cards into their new spots.
- **About page:** the belief band has slow drifting riso lines (red, blue,
  pink). They only run while the band is on screen.
- **Moving between pages** cross-fades (View Transitions API), and project
  titles morph into the case-study heading.

All of it turns off when the visitor's system asks for reduced motion.
With no JavaScript, all content still shows.

`css/theme.css`, `css/ticketing-case-study.css`, `css/noka-case-study.css` and `Folder.tsx` are left over from earlier versions and
aren't used by any page; they can be deleted.
