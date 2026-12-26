// The account's look. Fill every value before the first scene: take them from the account's brand (its CLAUDE.md,
// brand files or recent reels), or ask the person. Nothing renders until SET is true.
export const SET = false;

export const THEME = {
  paper: '#F5EFE3',       // page/paper colour behind the ink
  ink: '#101114',         // pen colour
  accent: '#FF6A13',      // one flat accent (clothes, flags, boats)
  accent2: '#FFD23F',     // second accent, used sparingly
  water: '#86c2bc',       // main fill for sea, pools, sky tint; scenes derive lighter/darker tones from it
  tagBg: '#FFD23F',       // price/fact tag background
  tagText: '#101114',     // price/fact tag text
  tagFont: 'Tag Font',    // font-family name for tags; declare it in index.html with an @font-face pointing at fonts/
  tagWeight: 700,
};
