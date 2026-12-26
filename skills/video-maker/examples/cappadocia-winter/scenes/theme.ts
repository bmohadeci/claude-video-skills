// Cappadocia in winter: dawn lavender to peach sky, warm tuff rock, snow (sand slot = snow, water/shallow = cool snow shade).
// Paper cut-out style: the colours of the paper stock and the tag font.
// An account swaps these values (its own brand colours, its own tag font) and every scene re-tints: scenes only
// read colours from here and derive lighter/darker sheets with tone(). Nothing renders until SET is true.
export const SET = true;

export const THEME = {
  paper: '#F1E8DE',       // backing card behind everything (shows only at the very edges)
  ink: '#2B2320',         // darkest sheet: hair, text, small dark details
  fringe: '#FFFDF8',      // the white core that shows where a sheet is torn rather than cut
  shadow: '#3B2A34',      // colour of the drop shadows between sheets (kept warm, never pure black)
  skyTop: '#9A8CC6',      // sky sheet at the top of the frame
  skyLow: '#FCD9B6',      // sky sheet at the horizon; the bands in between are mixed from these two
  sun: '#FFF3D9',         // sun disc and its halo rings
  water: '#9DB4D6',       // main sea sheet; deeper and shallower strips are derived from it
  shallow: '#DCE6F2',     // shallows and the brightest wave strip
  rock: '#E3B38E',        // limestone lit by low sun
  far: '#B8A7C9',         // hazy far islands
  leaf: '#5E7F6A',        // foliage; darker and lighter greens are derived from it
  sand: '#FBF8F3',        // dry sand
  wood: '#8E5F45',        // trunks, boats, decking
  accent: '#E4533F',      // one bold sheet (a dress, a flower, a flag)
  accent2: '#F6B83A',     // second accent, used sparingly
  skin: '#C98B63',        // default skin sheet (scenes may vary it per figure)
  tagBg: '#FFD23F',       // price/fact tag card
  tagText: '#2B2320',     // price/fact tag text
  tagFont: 'Tag Font',    // font-family for tags; declared in index.html with an @font-face pointing at fonts/
  tagWeight: 700,
};
