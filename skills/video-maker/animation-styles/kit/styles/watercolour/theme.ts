// The watercolour palette. An account swaps these values for its own brand colours (keep them as pigments: mid-value,
// slightly greyed colours read as paint; neon or pure primaries read as vector). Every scene derives its lighter and
// darker tones from these slots with tone(), so changing a slot re-paints every shot. Nothing renders until SET is true.
export const SET = true;

export const THEME = {
  paper: '#FBF7EE',       // the sheet: unpainted paper is the brightest white in the picture
  ink: '#2A2321',         // pen: sepia-black, never pure black
  sky: '#F2B880',         // golden-hour glow near the horizon (wet-in-wet into paper above)
  skyCool: '#9CC6DB',     // cool wash high in the sky, used thinly
  sun: '#FFD66B',         // the sun bloom and warm highlights
  water: '#2FB3AE',       // turquoise sea (cobalt-teal)
  waterDeep: '#1F7698',   // deep water, reflections, shadow on water
  rock: '#C9B08A',        // limestone / stucco / sand-stone body wash
  shade: '#7D78A8',       // violet shadow glaze laid over everything in shadow
  leaf: '#7BAA45',        // sap green foliage
  leafDark: '#2F6644',    // dark foliage accents, wet-in-wet drops
  sand: '#EDCC92',        // beach sand, terracotta mixes from it
  skin: '#D99B74',        // default skin wash (vary per figure with tone())
  accent: '#E2553B',      // vermilion: one strong accent (a boat, a dress, an umbrella)
  accent2: '#E9A23B',     // marigold: second accent, sparingly
  bloom: '#D4458C',       // quinacridone magenta: bougainvillea, flowers, a scarf
  tagBg: '#F4DDA8',       // washi-tape colour behind the price tag
  tagPrint: '#E2553B',    // the tape's printed pattern
  tagText: '#2A2321',     // hand-lettered tag text
  tagFont: 'WC Tag',      // font-family declared in index.html (fonts/InstrumentSerif-Italic.ttf, OFL)
  tagWeight: 400,
};
