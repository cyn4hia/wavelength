# wavelength 🌊

Are we on the same wavelength? A summery, bubbly online replica of the party game **Wavelength**, built for pass-and-play.

## How to play

1. **The Psychic** taps *peek* to see where the hidden target landed on the spectrum (e.g. *Hot ↔ Cold*), spins it if they like, then says a clue out loud that "sits" at that spot — and hides the dial.
2. **The Guessers** rotate the dial to where they think the clue lands and lock it in.
3. The cover slides open: **4 points** for the center band, **3** and **2** for the bands around it.

Cards never repeat within a game (until the whole deck has been played), and
the 🃏 chip opens the deck editor — add your own custom spectrums (saved in
your browser) and optionally switch off the ~90 built-in cards.

## Run locally

```bash
npm install
npm run dev      # Vite dev server
npm test         # engine unit tests
npm run build    # production build → apps/web/dist
```

## Architecture

```
packages/engine   pure TypeScript game engine — state machine, categories,
                  target math, scoring. No DOM, no React. A future
                  multiplayer server can import this unchanged.
apps/web          Vite + React + Framer Motion frontend. Talks to the
                  engine only through its public API (reduce/actions).
```

The engine reducer is fully deterministic — all randomness enters through
action payloads — so game state can later be replayed, synced, or moved
server-side without touching the UI.

## Deploying to GitHub Pages

Already wired up: [.github/workflows/deploy.yml](.github/workflows/deploy.yml)
builds and publishes on every push to `main`. One-time setup:

1. Push this repo to GitHub.
2. In the repo settings → **Pages** → set **Source** to *GitHub Actions*.

The Vite build uses a relative `base`, so it works from any subpath.
