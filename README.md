# Aftermove

Review completed chess games in your browser, with no daily quota or sign-up.

## Run locally

Open [Aftermove](https://nirajmallik69-ux.github.io/aftermove/) or download the repository. For local use, copy stockfish-19-single.js and stockfish-19-single.wasm from the [19.0.2 release](https://github.com/nmrugg/stockfish.js/releases/tag/v19.0.2) into the repository root, check their SHA-256 digests against .github/workflows/pages.yml, then serve the root with `python -m http.server 8000` and open http://localhost:8000.

1. Wait for first-time setup. Choose Chess.com or Lichess and enter a username. You can also open a Lichess game link or paste or upload a single standard PGN.
2. Pick a game. Use the arrow keys to replay it or click the evaluation graph.
3. Select **Next error** to jump to a flagged move and **Show best move** to compare the engine suggestion.

## Analysis and privacy

Full Stockfish 19 (Stockfish.js 19.0.2, single-threaded) runs in a browser worker at maximum skill. The first full download is approximately 95 MiB. The browser verifies it and caches the engine in Cache Storage. Clearing site data, private browsing, or storage eviction can require another download. Default depth is 18. Settings also offers 14, 22 and 24. The selected mode persists in your browser. Lite and the basic offline engine require explicit selection. A failed download stops the review. GitHub Actions verifies release checksums before deploying to Pages. Username searches contact only the selected provider. PGN analysis runs locally.

Positive scores favor White. An estimated loss of 0.5, 1 or 2 pawns flags an inaccuracy, mistake or blunder respectively. These labels are independent estimates. A missed forced mate earns a Miss. A top move that offers material can earn Brilliant and a top move following a reversal can earn Great. These heuristics can misclassify moves. Custom sounds can be loaded under Settings > Custom move sounds and stay in local browser storage. Only standard starting positions are supported. Draw claims are not evaluated.

## Development

The HTML entry point loads home.css and review.css. chess.js handles rules and parsing. providers.js handles imports, setup.js and engine.js manage engine startup and analysis, and offline.js runs the optional fallback. board.js, artwork.js, motion.js, player.js, grades.js and audio.js handle playback and feedback. app.js and state.js coordinate the views. The audio directory holds the supplied effects. Test changes with the sample game and a PGN including castling, promotions or en passant. Use only for completed games. Independent of Chess.com.

## License

Audio effects are supplied separately and remain subject to their respective rights. Copyright 2026 Aftermove contributors. The code is released under [GPL-3.0-or-later](LICENSE). The bundled JS and WASM files are unmodified [Stockfish.js v19.0.2 release assets](https://github.com/nmrugg/stockfish.js/releases/tag/v19.0.2), copyright the Stockfish developers and Stockfish.js contributors, licensed under GPLv3. [Corresponding source and build instructions](https://github.com/nmrugg/stockfish.js/tree/v19.0.2).
