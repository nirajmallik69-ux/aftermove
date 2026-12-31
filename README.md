# Aftermove

Review completed chess games in your browser, with no daily quota or sign-up.

## Run locally

Open [Aftermove](https://nirajmallik69-ux.github.io/aftermove/) or download the repository and serve its root with `python -m http.server 8000` and open http://localhost:8000.

1. Select **Import game** and enter a Chess.com username, or paste or upload a single standard PGN.
2. Pick a game. Use the arrow keys to replay it or click the evaluation graph.
3. Select **Next error** to jump to a flagged move and **Show best move** to compare the engine suggestion.

## Analysis and privacy

Stockfish 19 Lite (Stockfish.js 19.0.2, single-threaded) loads from this site and runs in a browser worker. If the download fails, a shallow offline engine takes over. Check the engine status before interpreting results. The offline engine can miss tactics. Username lookup sends the username to Chess.com. PGN analysis runs locally.

Positive scores favor White. An estimated loss of 0.5, 1 or 2 pawns flags an inaccuracy, mistake or blunder respectively. These labels are independent estimates. Only standard starting positions are supported. Draw claims are not evaluated.

## Development

The interface, PGN parser, legal move generator and fallback engine live in index.html. Test changes with the sample game and a PGN including castling, promotions or en passant. Use only for completed games. Independent of Chess.com.

## License

Copyright 2026 Aftermove contributors. Released under [GPL-3.0-or-later](LICENSE). The bundled JS and WASM files are unmodified [Stockfish.js v19.0.2 release assets](https://github.com/nmrugg/stockfish.js/releases/tag/v19.0.2), copyright the Stockfish developers and Stockfish.js contributors, licensed under GPLv3. [Corresponding source and build instructions](https://github.com/nmrugg/stockfish.js/tree/v19.0.2).
