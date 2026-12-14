// Constant declarations
const colors = {
  transparent: 'transparent',
  black: '#000000',
  white: '#ffffff',
  'bricky-brick': '#CC4429',
  'namara-grey': '#7b7b7b',
  'moon-veil': '#8B9BB1',
  'bengala-red': '#932d19',
  grenadier: '#c24e37',
  tabasco: '#A02912',
  unbleached: '#FCFAF5',
  'blue-shimmer': '#b6dce1',
  brilliance: '#fdfdfd',
  'minor-blue': '#b8e0e7',
  'aqua-belt': '#7DCECC',
  'halite-blue': '#0A2A45',
  'lusty-salmon': '#efb4a6',
  'army-canvas': '#5D7261',
  'verve-violet': '#934D7D',
  'trapped-darkness': '#0F1A2C',
  'tangerine-flake': '#E57C5C',
  'bleeding-crimson': '#99170F',
  'birch-strain': '#DDB760',
  'tangerine-cream': '#ffa386',
}

const themes = {
  light: {
    primary: colors.white,
    secondary: colors.black,
    contrast: colors['bricky-brick'],
  },
  dark: {
    primary: colors.black,
    secondary: colors.white,
    contrast: colors['bricky-brick'],
  },
  'bricky-brick': {
    primary: colors['bricky-brick'],
    secondary: colors.black,
    contrast: colors.white,
  },
}

const breakpoints = {
  breakpointMobile: 800,
  breakpointTablet: 1200,
}

// Media queries shared between CSS (Tailwind variants) and JS (matchMedia,
// <source media>), so both always agree.
const mediaQueries = {
  // Hero video: the wide (16:9) cut plays on every screen held sideways,
  // phones included; on a sideways phone the 9:16 cut showed only about a
  // quarter of its height. Width alone misfires on iPads (a 13" iPad Pro is
  // 1376px wide in landscape but 1032px in portrait), so the cut follows the
  // screen's shape instead.
  heroLandscape: '(orientation: landscape)',
  // Hero video: the tablet (3:4) cut plays on screens held upright that are at
  // least as wide as the smallest iPad (an iPad mini is 744px wide in
  // portrait); the 9:16 cut cropped about a quarter of its height on them.
  // Phones stay well under this (the widest are ~440px). Width is the main
  // test, not aspect ratio, because a phone's ratio shifts as Safari's toolbar
  // collapses on scroll, which would restart the video mid-scroll. The ratio
  // floor only keeps out tall screens that are wide enough: phones in
  // "desktop site" mode (~980px, ratio ~0.46) and portrait monitors (~0.56),
  // where 9:16 fits better. The narrowest iPad, the mini, is ~0.66.
  heroTablet:
    '(orientation: portrait) and (min-width: 700px) and (min-aspect-ratio: 5/8)',
}

const screens = {
  mobile: { width: 375, height: 650 },
  tablet: { width: 768, height: 1024 },
  desktop: { width: 1440, height: 816 },
}

/** @type {(keyof typeof themes)[]} */
const themeNames = Object.keys(themes)

const config = {
  themes,
}

export {
  breakpoints,
  colors,
  config,
  mediaQueries,
  screens,
  themeNames,
  themes,
}
