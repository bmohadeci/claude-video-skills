// The poster's printing inks. A vintage poster is printed with a handful of flat inks, so the whole style hangs on
// these seven colours: every band, shade and tint in a scene is mixed from them with tone() in common.ts.
// An account swaps these values (and the tag font) to re-theme every scene at once; keep the roles, change the hues.
// Nothing renders until SET is true.
export const SET = true;

export const THEME = {
  paper: '#F4E6CB',       // poster paper: clouds, foam, highlights, the lightest sky band
  ink: '#1F2B45',         // key plate, the darkest ink: near silhouettes, hair, deepest shadow
  sun: '#F6C14B',         // sun disc, glints, lit sand, the badge
  warm: '#EB8A3E',        // golden-hour orange: lit cliff faces, the sky near the sun
  hot: '#CF4B37',         // vermilion accent: one dress, a stripe, the badge rim (use sparingly)
  sea: '#2BA39C',         // turquoise: water and the cool half of the sky
  deep: '#1C5E70',        // deep teal: jungle, far water, mid-distance shadow
  tagBg: '#F6C14B',       // badge fill
  tagRim: '#CF4B37',      // badge serrated rim
  tagText: '#1F2B45',     // badge lettering
  tagFont: 'Poster Grotesque', // declared in index.html with an @font-face pointing at fonts/
  tagWeight: 800,
};
