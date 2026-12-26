// Paper cut-out style: the colours of the paper stock and the tag font.
// An account swaps these values (its own brand colours, its own tag font) and every scene re-tints: scenes only
// read colours from here and derive lighter/darker sheets with tone(). Nothing renders until SET is true.
export const SET = true;

export const THEME = {
  paper: '#F3E9D8',       // backing card behind everything (shows only at the very edges)
  ink: '#2B2320',         // darkest sheet: hair, text, small dark details
  fringe: '#FFF9EE',      // the white core that shows where a sheet is torn rather than cut
  shadow: '#3A2414',      // colour of the drop shadows between sheets (kept warm, never pure black)
  skyTop: '#EE9478',      // sky sheet at the top of the frame
  skyLow: '#FCEBBE',      // sky sheet at the horizon; the bands in between are mixed from these two
  sun: '#FFF4D6',         // sun disc and its halo rings
  water: '#2FA9AC',       // main sea sheet; deeper and shallower strips are derived from it
  shallow: '#93DCCB',     // shallows and the brightest wave strip
  rock: '#DE9E68',        // limestone lit by low sun
  far: '#C7A2B4',         // hazy far islands
  leaf: '#3F8F55',        // foliage; darker and lighter greens are derived from it
  sand: '#F3D7A4',        // dry sand
  wood: '#A9714A',        // trunks, boats, decking
  accent: '#F0644B',      // one bold sheet (a dress, a flower, a flag)
  accent2: '#FFC94A',     // second accent, used sparingly
  skin: '#C98B63',        // default skin sheet (scenes may vary it per figure)
  tagBg: '#FFD23F',       // price/fact tag card
  tagText: '#2B2320',     // price/fact tag text
  tagFont: 'Tag Font',    // font-family for tags; declared in index.html with an @font-face pointing at fonts/
  tagWeight: 700,
};
