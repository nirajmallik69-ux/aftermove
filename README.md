# Aftermove

Review completed chess games in your browser, with no daily quota or sign-up.

## Run locally

Open [Aftermove](https://nirajmallik69-ux.github.io/aftermove/) or download the repository. For local use, copy stockfish-19-single.js and stockfish-19-single.wasm from the [19.0.2 release](https://github.com/nmrugg/stockfish.js/releases/tag/v19.0.2) into the repository root, check their SHA-256 digests against .github/workflows/pages.yml, then serve the root with `python -m http.server 8000` and open http://localhost:8000.

1. Select **Import game** and enter a Chess.com username, or paste or upload a single standard PGN.
2. Pick a game. Use the arrow keys to replay it or click the evaluation graph.
3. Select **Next error** to jump to a flagged move and **Show best move** to compare the engine suggestion.

## Analysis and privacy

Full Stockfish 19 (Stockfish.js 19.0.2, single-threaded) runs in a browser worker at maximum skill. The first full download is approximately 95 MiB. Default depth is 18. Settings also offers 14, 22 and 24. The selected mode persists in your browser. Lite and the basic offline engine require explicit selection. A failed download stops the review. GitHub Actions verifies release checksums before deploying to Pages. Username lookup sends the username to Chess.com. PGN analysis runs locally.

Positive scores favor White. An estimated loss of 0.5, 1 or 2 pawns flags an inaccuracy, mistake or blunder respectively. These labels are independent estimates. A missed forced mate earns a Miss. A top move that offers material can earn Brilliant and a top move following a reversal can earn Great. These heuristics can misclassify moves. Custom sounds can be loaded under Settings > Custom move sounds and stay in local browser storage. Only standard starting positions are supported. Draw claims are not evaluated.

## Development

The interface, PGN parser, legal move generator and fallback engine live in index.html. Test changes with the sample game and a PGN including castling, promotions or en passant. Use only for completed games. Independent of Chess.com.

## License

Copyright 2026 Aftermove contributors. Released under [GPL-3.0-or-later](LICENSE). The bundled JS and WASM files are unmodified [Stockfish.js v19.0.2 release assets](https://github.com/nmrugg/stockfish.js/releases/tag/v19.0.2), copyright the Stockfish developers and Stockfish.js contributors, licensed under GPLv3. [Corresponding source and build instructions](https://github.com/nmrugg/stockfish.js/tree/v19.0.2).
