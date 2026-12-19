// args.ts: turns the raw command-line words into validated timer options.
// Usage: pomodoro <minutes> [hours] [message]
// 
// Keeping this separate from the rest of the app means the rules for valid
// input live in one place, and nothing else has to worry about bad input.

export interface PomodoroOptions {
  readonly totalSeconds: number;
  readonly message: string | undefined;
}

export class UsageError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'UsageError';
  }
}

/** Help text printed with --help and after any input error. */
export const USAGE = `Usage: pomodoro <minutes> [hours] [message]

  minutes   required, a whole number greater than 0
  hours     optional, a whole number 0 or greater (default 0)
  message   optional, text shown under the clock

Examples:
  pomodoro 25                  25-minute countdown
  pomodoro 25 "Focus"          25 minutes, with a message
  pomodoro 30 1 "Deep work"    1 hour 30 minutes, with a message
  pomodoro 5 0 Short break     words after the numbers become the message`;

const WHOLE_NUMBER = /^\d+$/;
const LOOKS_NUMERIC = /^[+-]?(\d+\.?\d*|\.\d+)$/;

export function parseArgs(argv: readonly string[]): PomodoroOptions | 'help' {
  const [minutesArg, ...rest] = argv;

  if (minutesArg === undefined) {
    throw new UsageError('Missing <minutes>.');
  }
  if (minutesArg === '-h' || minutesArg === '--help') {
    return 'help';
  }

  const minutes = parseWholeNumber(minutesArg, 'minutes');
  if (minutes === 0) {
    throw new UsageError('<minutes> must be greater than 0.');
  }

  let hours = 0;
  let messageWords = rest;
  const second = rest[0];
  if (second !== undefined && LOOKS_NUMERIC.test(second)) {
    hours = parseWholeNumber(second, 'hours');
    messageWords = rest.slice(1); // everything after the hours is the message
  }

  const joined = messageWords.join(' ').trim();
  const message = joined === '' ? undefined : joined;

  const totalSeconds = hours * 3600 + minutes * 60;
  
  if (!Number.isSafeInteger(totalSeconds)) {
    throw new UsageError('That duration is too large.');
  }

  return { totalSeconds, message };
}

function parseWholeNumber(text: string, name: 'minutes' | 'hours'): number {
  if (!WHOLE_NUMBER.test(text)) {
    const rule = name === 'minutes' ? 'greater than 0' : '0 or greater';
    throw new UsageError(`<${name}> must be a whole number ${rule}, but got "${text}".`);
  }

  const value = Number(text);
  if (!Number.isSafeInteger(value)) {
    throw new UsageError(`<${name}> is too large: "${text}".`);
  }

  return value;
}
