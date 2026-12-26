// The account's look for the risograph style. An account swaps these values; scenes never name a colour directly,
// they ask for densities of the three ink SLOTS, so re-theming is only a matter of changing the hex values here.
//
// Keep each slot in its role or the scenes will read wrong:
//   a: the warm accent ink (dresses, sunset glow, flowers)       e.g. Fluorescent Pink, Bright Red, Orange
//   b: the cool, dark ink (water, shade, foliage, outlines)      e.g. Teal, Blue, Federal Blue
//   c: the light ink (sun, sand, skin, highlights)               e.g. Yellow, Sunflower
// a + b overprinted is the darkest colour on the page (hair, outlines), b + c is the green of the leaves,
// a + c is the orange of the sun. Check those three overlaps after swapping inks.
export const SET = true;

export const THEME = {
  paper: '#F4EEE2',                     // uncoated off-white stock
  inks: [
    { slot: 'a', name: 'Fluorescent Pink', hex: '#FF48B0', angle: 75 },
    { slot: 'b', name: 'Teal', hex: '#00838A', angle: 15 },
    { slot: 'c', name: 'Yellow', hex: '#FFE800', angle: 45 },
  ],
  opacity: 0.94,       // how much a solid ink covers (riso inks are slightly transparent)
  cell: 12,            // halftone cell in output pixels at 1080 wide (dots of 6 px and up survive Instagram)
  misreg: 1.0,         // misregistration scale: 1 = about 2 px offset per plate plus a slow 1 px drift
  tagFont: 'Space Mono',                // declared in index.html, file in fonts/ with its OFL licence
  tagWeight: 700,
  // the price sticker, as ink densities [a, b, c]
  tagBg: [0, 0, 1] as const,            // solid yellow
  tagShadow: [1, 0, 0] as const,        // pink plate printed offset behind it
  tagText: [1, 1, 0] as const,          // a + b: the darkest overprint
};
