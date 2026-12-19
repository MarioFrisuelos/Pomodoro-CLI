#!/usr/bin/env node
// index.ts: entry point. Reads the arguments, then runs and draws the countdown
// and the overtime count that follows it.

import { parseArgs, UsageError, USAGE, type PomodoroOptions } from './args.js';
import { renderBig } from './digits.js';
import { formatTime } from './format.js';
import { ansi, drawFrame, type Line } from './screen.js';
import { startCountdown } from './timer.js';

/**
 * Exit codes: 0 when finished (Ctrl+C during overtime), 1 bad input,
 * 128 + signal number when cancelled before the end (shell convention).
 */
const EXIT_USAGE = 1;
const EXIT_SIGINT = 130; // 128 + 2 (SIGINT, sent by Ctrl+C)
const EXIT_SIGTERM = 143; // 128 + 15 (SIGTERM, sent by `kill` or `docker stop`)

/** During overtime, ring the bell again every this many seconds (5 minutes). */
const OVERTIME_BELL_EVERY_SECONDS = 5 * 60;

function main(): void {
  let options: PomodoroOptions;
  try {
    const parsed = parseArgs(process.argv.slice(2));
    if (parsed === 'help') {
      console.log(USAGE);

      return;
    }
    options = parsed;
  } catch (err) {
    if (err instanceof UsageError) {
      const label = process.stderr.isTTY ? `${ansi.red}Error:${ansi.reset}` : 'Error:';
      console.error(`${label} ${err.message}\n\n${USAGE}`);
      process.exitCode = EXIT_USAGE;

      return;
    }
    throw err; // anything else is a bug: let it crash loudly with a stack trace
  }

  run(options);
}

function run({ totalSeconds, message }: PomodoroOptions): void {
  const showHours = totalSeconds >= 3600;

  let remaining = totalSeconds; // remembered so we can redraw on window resize
  let finished = false; // true once the countdown has reached zero
  let overtime = 0; // whole seconds counted since the countdown reached zero

  /** Build every line of the screen for the current state, then draw it. */
  const render = (): void => {
    // Overtime is shown as "+MM:SS" (or "+HH:MM:SS"). The hours field appears
    // if the original timer had one, or once overtime itself passes an hour.
    const clockText =
      overtime > 0
        ? '+' + formatTime(overtime, showHours || overtime >= 3600)
        : formatTime(remaining, showHours);

    // Clock color tells you the state at a glance:
    // cyan = counting down, green = just finished, red = in overtime.
    const clockStyle = overtime > 0 ? ansi.red + ansi.bold : finished ? ansi.green + ansi.bold : ansi.cyan;
    const lines: Line[] = renderBig(clockText).map((text) => ({ text, style: clockStyle }));

    lines.push({ text: '' }); // blank spacer line
    if (message !== undefined) {
      lines.push({ text: message, style: ansi.bold });
    }
    if (finished) {
      lines.push({ text: '' });
      lines.push({ text: "Time's up!", style: ansi.green + ansi.bold });
      lines.push({ text: 'Counting overtime. Ctrl+C to finish', style: ansi.dim });
    } else {
      lines.push({ text: 'Ctrl+C to stop', style: ansi.dim });
    }
    drawFrame(lines);
  };

  let cursorRestored = false;
  const restoreCursor = (): void => {
    if (!cursorRestored) {
      cursorRestored = true;
      process.stdout.write(ansi.reset + ansi.showCursor);
    }
  };
  process.on('exit', restoreCursor);

  const onResize = (): void => {
    process.stdout.write(ansi.clearScreen);
    render();
  };
  process.stdout.on('resize', onResize);

  // Start: clear the screen once and hide the cursor. Later ticks only
  // overwrite in place, so the terminal never scrolls.
  process.stdout.write(ansi.clearScreen + ansi.hideCursor);

  // Ctrl+C sends SIGINT. By default Node would die instantly, leaving the
  // cursor hidden and the screen half-drawn. Handling it ourselves lets us
  // stop the timer, restore the terminal, and say what happened.
  // stopCountdown is filled in below once the countdown has started; until
  // then it is a harmless "do nothing" function.
  let stopCountdown: () => void = () => {};
  const quit = (signalExitCode: number): void => {
    stopCountdown();
    restoreCursor();
    if (finished) {
      const over = formatTime(overtime, showHours || overtime >= 3600);
      process.stdout.write(`\n${ansi.dim}Finished with ${over} of overtime.${ansi.reset}\n`);
      process.exit(0);
    }
    process.stdout.write(`\n${ansi.dim}Stopped.${ansi.reset}\n`);
    process.exit(signalExitCode);
  };
  process.on('SIGINT', () => quit(EXIT_SIGINT));
  process.on('SIGTERM', () => quit(EXIT_SIGTERM));

  stopCountdown = startCountdown(totalSeconds, {
    onTick(seconds) {
      remaining = seconds;
      render();
    },
    onDone() {
      finished = true;
      render();
      process.stdout.write(ansi.bell); // ring the terminal bell at zero
    },
    onOvertime(seconds) {
      overtime = seconds;
      render();
      if (seconds % OVERTIME_BELL_EVERY_SECONDS === 0) {
        process.stdout.write(ansi.bell);
      }
    },
  });
}

main();
