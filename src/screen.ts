const CSI = '\x1b[';

/** The raw escape sequences we use, named so the code reads like English. */
export const ansi = {
  hideCursor: `${CSI}?25l`, // stop the blinking cursor from flickering over the digits
  showCursor: `${CSI}?25h`, // give the cursor back
  clearScreen: `${CSI}2J`, // erase everything visible
  home: `${CSI}H`, // move cursor to row 1, column 1
  clearLine: `${CSI}2K`, // erase the current line
  clearBelow: `${CSI}J`, // erase from the cursor to the end of the screen
  bold: `${CSI}1m`,
  dim: `${CSI}2m`,
  red: `${CSI}31m`,
  green: `${CSI}32m`,
  cyan: `${CSI}36m`,
  reset: `${CSI}0m`, // turn off all colors/styles set above
  bell: '\x07', // the ASCII "BEL" character: the terminal beeps or flashes
} as const; // "as const" makes every value a fixed, read-only string

/** Blank lines left above the clock, so it doesn't crowd the command line. */
const TOP_MARGIN_LINES = 3;

/** One line to draw: its text, and optional ANSI style codes to wrap it in. */
export interface Line {
  readonly text: string;
  readonly style?: string;
}

/**
 * Redraw the whole frame in place, horizontally centred.
 *
 * Instead of clearing the screen every tick (which can flicker), we jump the
 * cursor to the top-left and overwrite each line, erasing what was there.
 * Then we erase anything left below, in case the previous frame was taller.
 * Everything is sent in ONE write() so the terminal paints it all at once.
 */
export function drawFrame(lines: readonly Line[]): void {
  const width = process.stdout.columns || 80;
  
  let out = ansi.home + '\n'.repeat(TOP_MARGIN_LINES);

  for (const line of lines) {
    const padding = ' '.repeat(Math.max(0, Math.floor((width - line.text.length) / 2)));
    const body = line.style ? `${line.style}${line.text}${ansi.reset}` : line.text;
    out += ansi.clearLine + padding + body + '\n';
  }
  
  out += ansi.clearBelow;
  process.stdout.write(out);
}
