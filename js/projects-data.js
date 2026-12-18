// One list of projects, shared by the homepage and the Work page.
// To publish a "coming soon" project: give it an `href` and set
// `status: 'live'`. `color` picks its palette dot (red, pink or blue).
// `shows` (optional): the skills the project proves, shown on the Work page.
// `stats` (optional): [number, label] pairs shown on the homepage card. Covers are 1600 x 1100 images in images/cover-*.jpg.
window.PROJECTS = [
  {
    id: 'ticketing',
    shows: 'UX research · information architecture · stakeholder buy-in',
    title: 'BYUI Ticketing',
    desc: "UX research case study rethinking BYU-Idaho's ticket buying experience, from login to checkout.",
    role: 'Lead UX Researcher',
    kind: 'UX research',
    when: 'Spring 2025',
    status: 'live',
    href: 'ticketing-case-study.html',
    image: 'images/cover-ticketing.jpg',
    color: 'red',
    featured: true,
    stats: [['86', 'participants'], ['11', 'rounds of research'], ['4', 'methods'], ['4', 'data-backed fixes']]
  },
  {
    id: 'noka',
    shows: 'Interface design · prototyping · usability testing',
    title: 'Noka Camping Supply',
    desc: 'A camping gear app and website for experienced adventurers, designed to help people find quality gear they trust, fast.',
    role: 'Lead UX Designer & Researcher',
    kind: 'Mobile app · UX case study',
    when: 'Google UX Certificate',
    status: 'live',
    href: 'noka-case-study.html',
    image: 'images/cover-noka.jpg',
    color: 'pink',
    featured: true
  },
  {
    id: 'safewalk',
    shows: 'Interaction design · research · building with developers',
    title: 'SafeWalk',
    desc: 'A myBYUI widget that lets students share their walk with Campus Security, so someone makes sure they get home.',
    role: 'Lead Student UX Designer & Researcher',
    kind: 'Mobile widget · UX design & research',
    when: 'Fall 2026',
    status: 'live',
    href: 'safewalk-case-study.html',
    image: 'images/cover-safewalk-widget.jpg',
    color: 'blue',
    featured: true,
    stats: [['5', 'rounds of research'], ['4', 'methods']]
  },
  {
    id: 'design-system',
    shows: 'Design systems · Figma components · developer handoff',
    title: 'BYUI Design System',
    desc: 'Tokens, components, and page patterns for the university web.',
    role: 'UX Designer',
    kind: 'Design system · Figma',
    when: 'August 2026',
    status: 'live',
    href: 'design-system-case-study.html',
    image: 'images/cover-design-system.jpg',
    color: 'red'
  },
  {
    id: 'registration',
    title: 'Registration Redesign',
    desc: 'Rethinking the registration process, from visual web designs to a coordinated communications strategy.',
    role: 'Lead Student UX Designer & Researcher',
    kind: 'Web & mobile · UX design',
    when: 'In progress',
    status: 'soon',
    image: 'images/cover-registration.jpg',
    color: 'pink',
    featured: true
  },
  {
    id: 'health',
    title: 'Student Health',
    desc: 'Health center information that students can actually find.',
    kind: 'Web · UX design',
    when: 'In progress',
    status: 'soon',
    image: 'images/cover-health.jpg',
    color: 'blue'
  }
];
