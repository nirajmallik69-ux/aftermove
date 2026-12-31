# Local development and deployment

[Project overview](../README.md) · [Architecture](ARCHITECTURE.md) · [Contributing](../CONTRIBUTING.md)

Use Node.js 22 or 24 with npm. There are no npm dependencies, API keys, database migrations or accounts to configure.

```sh
git clone https://github.com/nirajmallik69-ux/aftermove.git
cd aftermove
npm test
npm start
```

Visit http://127.0.0.1:8000/ and choose **Try a sample game**. Stop the server with Ctrl+C. It serves a built snapshot. Restart it after changing a source file. Treat `dist/` as disposable build output.

| Command | Result |
| --- | --- |
| `npm test` | Runs chess regressions and repository checks without network access. |
| `npm run build` | Verifies Stockfish and assembles a static `dist/` with synthesized move sounds. |
| `npm start` | Builds the same site and serves it on loopback. |
| `npm run build:book -- PATH` | Rebuilds the opening table from five TSV files. |

## Engine files

The first build fetches the JS and WASM listed in [the manifest](../scripts/stockfish.json) from Stockfish.js v19.0.2. Allow about 95 MiB of downloads and space for both the cache and build. Each build checks SHA-256 before using the files. The browser has a separate cache.

If GitHub downloads are blocked, copy both files from the [pinned release](https://github.com/nmrugg/stockfish.js/releases/tag/v19.0.2) to `.cache/19.0.2/` and rerun the command. If a checksum fails, remove the affected cached copy and fetch it again. Investigate persistent mismatches before changing a pin.

To upgrade, update the manifest, the loader's filename, byte count, hash, URL and cache version, the interface labels and [notices](../THIRD_PARTY.md) together. Test both fresh and cached starts.

## Opening data

Check out [chess-openings at 468fab6](https://github.com/lichess-org/chess-openings/tree/468fab651fdf9d85683f1536b60a90c069b45c32). Pass the directory containing `a.tsv` through `e.tsv` to the builder. Review changes to `src/core/opening-data.js` and run the tests. This step is only needed for opening data changes.

## Manual checks

1. Open a fresh profile and confirm first-run progress and completion. Reload and check a cached start.
2. Import the PGN below. Check the last square, checkmate message, graph and Summary. Flip the board, play backwards and revisit the last move.
3. Test the sample game, Next error, Best move and Return to game. Stop a review midway, then open another game.
4. Check a long username at 320 × 568, 390 × 844, 568 × 320 and desktop width. Check keyboard focus and that the playback row fits.
5. For provider changes, try one public completed game and one failed lookup. For sound changes, try mute, unmute and a personal clip.

```pgn
[White "Example A"]
[Black "Example B"]
[Result "0-1"]

1. f3 e5 2. g4 Qh4# 0-1
```

## Deploying a fork

Publish the contents of `dist/` to a static host with HTTPS, relative paths intact and the WASM MIME type `application/wasm`. Link to the exact source used for your build and retain the notices. Opening the HTML directly from the filesystem skips the web server that workers and fetch need.

For GitHub Pages use **Settings → Pages → GitHub Actions**. Run [Publish Aftermove](../.github/workflows/pages.yml) manually for the first deployment. It tests and builds on application changes to `main`. Documentation-only changes can skip deployment. Forks use the default recording-free build. The original hosted deployment keeps its existing sound pack. Review [the audio notes](../THIRD_PARTY.md) before publishing recorded effects.
