<div align="center">

<img src="docs/knight.svg" width="156" alt="">

# Aftermove

**Find the move that changed the game.**

Unlimited post-game chess reviews in your browser. Import from Chess.com, Lichess or PGN and explore the turning points with full Stockfish 19.

[**Open Aftermove**](https://nirajmallik69-ux.github.io/aftermove/) · [Review guide](docs/REVIEW.md) · [Contribute](CONTRIBUTING.md) · [Report a bug](https://github.com/nirajmallik69-ux/aftermove/issues/new/choose)

[![Checks](https://github.com/nirajmallik69-ux/aftermove/actions/workflows/checks.yml/badge.svg)](https://github.com/nirajmallik69-ux/aftermove/actions/workflows/checks.yml)
[![Publish Aftermove](https://github.com/nirajmallik69-ux/aftermove/actions/workflows/pages.yml/badge.svg)](https://github.com/nirajmallik69-ux/aftermove/actions/workflows/pages.yml)

</div>

## Review your first game

Open the [live app](https://nirajmallik69-ux.github.io/aftermove/) and choose **Try a sample game**. No account is required. First use downloads about **95 MiB** of engine data. Your browser can reuse the cached engine on later visits.

| Source | What to enter |
| --- | --- |
| Chess.com | A public username, then choose an archive month and a completed game. |
| Lichess | A username or a link to a public, completed standard game. |
| PGN | Paste or upload one game from the normal starting position. |

Select **Next error** to jump to a flagged move. Compare the played line with **Best move**, then return to the game. Use the graph, move list or arrow keys to explore. On phones, rotate to landscape to keep the board beside the review.

### What the review shows

- Named openings and transpositions from 3,865 Lichess opening lines.
- Move grades, an evaluation graph, estimated accuracy and a summary for both sides.
- Animated replay, board flipping, sound controls and PGN export.

Use Aftermove for completed games. Grades and game ratings are estimates. Results can vary with search time and device speed. [How analysis works](docs/REVIEW.md)

### Privacy

Stockfish runs in local browser workers. Pasted PGNs stay on your device during analysis. Online searches contact the selected provider and can load profile images. [What gets stored and shared](docs/PRIVACY.md)

## Run locally

Use **Node.js 22 or newer** with npm. No package installation is required.

```sh
git clone https://github.com/nirajmallik69-ux/aftermove.git
cd aftermove
npm test
npm start
```

Open [127.0.0.1:8000](http://127.0.0.1:8000/). The first build downloads and verifies the pinned Stockfish.js release. The tests work offline. To export a static site, run `npm run build` and serve `dist/`. [Setup, tests and deployment](docs/DEVELOPMENT.md)

## Project guide

| I want to… | Start here |
| --- | --- |
| Understand game imports, workers and the interface | [Architecture](docs/ARCHITECTURE.md) |
| Fix an import, sound or setup problem | [Support](SUPPORT.md) |
| Submit a change or test a phone layout | [Contributing](CONTRIBUTING.md) · [Code of conduct](CODE_OF_CONDUCT.md) |
| Report a sensitive concern | [Security policy](SECURITY.md) |
| Check data sources or reuse assets | [Third-party notices](THIRD_PARTY.md) |

## License and credits

Copyright 2026 Aftermove contributors. Code is licensed under [GPL-3.0-or-later](LICENSE). Thanks to the [Stockfish](https://github.com/official-stockfish/Stockfish), [Stockfish.js](https://github.com/nmrugg/stockfish.js/tree/v19.0.2) and [Lichess opening database](https://github.com/lichess-org/chess-openings) contributors.

The recorded effects in `audio/` have separate rights and no documented redistribution license. The default build excludes them and synthesizes move sounds. Aftermove is an independent project.
