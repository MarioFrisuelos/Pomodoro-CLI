/** How many text rows each glyph uses. */
export const GLYPH_HEIGHT = 5;

const GLYPHS: Readonly<Record<string, readonly string[]>> = {
  '0': ['█████',
        '█   █',
        '█   █',
        '█   █',
        '█████'],
  '1': ['    █',
        '    █',
        '    █',
        '    █',
        '    █'],
  '2': ['█████',
        '    █',
        '█████',
        '█    ',
        '█████'],
  '3': ['█████',
        '    █',
        '█████',
        '    █',
        '█████'],
  '4': ['█   █',
        '█   █',
        '█████',
        '    █',
        '    █'],
  '5': ['█████',
        '█    ',
        '█████',
        '    █',
        '█████'],
  '6': ['█████',
        '█    ',
        '█████',
        '█   █',
        '█████'],
  '7': ['█████',
        '    █',
        '    █',
        '    █',
        '    █'],
  '8': ['█████',
        '█   █',
        '█████',
        '█   █',
        '█████'],
  '9': ['█████',
        '█   █',
        '█████',
        '    █',
        '█████'],
  // Plus sign, shown in front of the overtime count: "+05:12".
  '+': ['     ',
        '  █  ',
        '█████',
        '  █  ',
        '     '],
  ':': ['   ',
        ' █ ',
        '   ',
        ' █ ',
        '   '],
};

/** Blank space between two glyphs, so digits don't touch each other. */
const GAP = '  ';

/**
 * Turn text like "24:59" into GLYPH_HEIGHT lines of big art.
 *
 * Text output is line by line, so we can't print one whole glyph and then the
 * next. Instead, for each row, we take that row from every glyph and join them
 * side by side.
 */
export function renderBig(text: string): string[] {
  // Look each one up once, up front, so a bad character fails immediately.
  const glyphs = [...text].map((char) => {
    const glyph = GLYPHS[char];
    if (glyph === undefined) {
      throw new Error(`No big glyph for character "${char}"`);
    }

    return glyph;
  });

  const lines: string[] = [];
  for (let row = 0; row < GLYPH_HEIGHT; row++) {
    lines.push(glyphs.map((glyph) => glyph[row] ?? '').join(GAP));
  }

  return lines;
}
