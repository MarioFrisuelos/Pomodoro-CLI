# Pomodoro CLI

A Pomodoro countdown timer for the terminal. 

It draws the time as big
digital-clock digits that redraw in place (no scrolling), shows an optional
message under the clock, and rings the terminal bell with a **Time's up!**
banner when it ends. Then it keeps counting **overtime** (`+00:42`) until you
press Ctrl+C.

```
     █████  █   █       █████  █████
         █  █   █   █   █      █   █
     █████  █████       █████  █████
     █          █   █       █      █
     █████      █       █████  █████

               Focus
           Ctrl+C to stop
```

Written in strict TypeScript, compiled to JavaScript, running on Node.js 22 LTS
inside Docker. No runtime dependencies.

## Requirements

- Docker with Docker Compose v2 (`docker compose ...`).
- Node.js is **not** needed on your machine: everything builds and runs in the container.
  (If you do have Node 22+, see [Running without Docker](#running-without-docker).)

## Build and start

From this folder:

```bash
docker compose up -d --build
```

This builds the image (compiling TypeScript inside it) and starts a container
named after the `app` service. The container stays running and idle, waiting
for you to start timers in it.

## Use

```bash
docker compose exec app pomodoro 25 0 "Focus"
```

Usage: `pomodoro <minutes> [hours] [message]`

| Argument  | Required | Rules                                   |
|-----------|----------|-----------------------------------------|
| `minutes` | yes      | whole number greater than 0             |
| `hours`   | no       | whole number 0 or greater (default `0`) |
| `message` | no       | any text, shown under the clock         |

- The clock shows `MM:SS`, or `HH:MM:SS` when the total is an hour or more.
- If the word after the minutes isn't a number, it's taken as the message, so
  `pomodoro 25 Focus` works. Unquoted words after the numbers are joined into
  one message.
- Something that looks like a number but isn't a valid one (`-1`, `1.5`) is an
  error, not a message.
- Press **Ctrl+C** to stop early. The cursor is restored and the exit code is 130.
- When the timer ends: the bell rings, the clock turns green, and **Time's up!**
  appears.
- **Overtime:** the program does not exit by itself. One second after the end
  it starts counting up how long you've gone over, shown as `+MM:SS` in red
  (`+HH:MM:SS` once it passes an hour), and the bell rings again every 5
  minutes of overtime (+05:00, +10:00, ...). Press **Ctrl+C** to finish: it prints
  e.g. `Finished with 03:12 of overtime.` and exits with code 0, because
  finishing after the end is the normal outcome.
- Invalid input prints a clear error plus the usage, with exit code 1.

### Examples

```bash
docker compose exec app pomodoro 25
```

```bash
docker compose exec app pomodoro 25 "Focus"
```

```bash
docker compose exec app pomodoro 30 1 "Deep work"
```

```bash
docker compose exec app pomodoro 5 0 Short break
```

```bash
docker compose exec app pomodoro --help
```

Error example:

```
$ docker compose exec app pomodoro 25 -1
Error: <hours> must be a whole number 0 or greater, but got "-1".
```

> **Bell:** the bell character is sent to your terminal. Whether you hear a
> sound or see a flash depends on your terminal settings (in macOS Terminal:
> Settings → Profiles → Advanced → Bell).

## Stop and remove

```bash
docker compose down -v
```

## After changing the code

Rebuild and restart the container:

```bash
docker compose up -d --build
```

## Running without Docker

With Node.js 22+ installed locally:

```bash
npm ci
```

```bash
npm run build
```

```bash
node dist/index.js 25 0 "Focus"
```

`npm run typecheck` checks types without writing files.
