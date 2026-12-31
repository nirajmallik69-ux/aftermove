# Aftermove

Review completed chess games in your browser, with no daily quota or sign-up.

## Run locally

Download index.html and open it in a modern browser. No build step is required. Alternatively, serve this directory with `python -m http.server 8000` and open http://localhost:8000.

1. Select **Import game** and enter a Chess.com username, or paste or upload a single standard PGN.
2. Pick a game. Use the arrow keys to replay it or click the evaluation graph.
3. Select **Next error** to jump to a flagged move and **Show best move** to compare the engine suggestion.

## Analysis and privacy

Stockfish.js 17.1 Lite downloads from jsDelivr and runs in a browser worker. If the download fails, a shallow offline engine takes over. Check the engine status before interpreting results. The offline engine can miss tactics. Username lookup sends the username to Chess.com. PGN analysis runs locally.

Positive scores favor White. An estimated loss of 0.5, 1 or 2 pawns flags an inaccuracy, mistake or blunder respectively. These labels are independent estimates. Only standard starting positions are supported. Draw claims are not evaluated.

## Development

The interface, PGN parser, legal move generator and fallback engine live in index.html. Test changes with the sample game and a PGN including castling, promotions or en passant. Use only for completed games. Independent of Chess.com.

## License

Copyright 2026 Aftermove contributors. Released under [GPL-3.0-or-later](LICENSE). [Stockfish.js](https://github.com/nmrugg/stockfish.js) is a separately downloaded GPLv3 engine.
