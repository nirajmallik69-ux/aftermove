# How a review travels through Aftermove

[Development](DEVELOPMENT.md) · [Move grades](REVIEW.md) · [Privacy](PRIVACY.md)

Aftermove is a static browser app. Deferred scripts in [index.html](../index.html) share a global scope and run in document order. The application starts after the other scripts register their handlers. Preserve that order when adding a file.

```mermaid
flowchart TD
  A[Public game or PGN] --> B[Parse moves and match openings]
  B --> C[Queue positions]
  C --> D[Browser workers]
  D --> E[Order results and grade moves]
  E --> F[Board, coach and graph]
```

| Area | Responsibility |
| --- | --- |
| [App](../src/app.js) | Parses an import, resets the old review, chooses orientation and starts the next review. |
| [Providers](../src/data/providers.js) | Reads a PGN or provider result, filters games, aborts replaced requests and loads profile imagery. |
| [Core](../src/core/) | Generates legal moves, parses notation, resolves book positions and calculates grades and game statistics. |
| [Engine](../src/engine/) | Downloads and caches the full engine, manages workers, orders results and supports a basic local search. |
| [Interface](../src/ui/) | Holds shared state, draws the board, animates moves and handles playback, sound and game sharing. |
| [Styles](../styles/) | Loads review, home and mobile styles in that order. The phone layout reuses the same controls and handlers. |
| [Tooling](../scripts/) | Generates openings, tests behavior and builds a static release. |

## Position indexing

A game of N half-moves has N + 1 positions. Position 0 is the initial board. At index i, the move just played is `moves[i - 1]`. Its evaluation compares `results[i - 1]` with the negated score from `results[i]` because the side to move changes. Flipping the board only changes presentation.

## Worker lifecycle

[Setup](../src/engine/setup.js) checks storage, verifies a new WASM download and prepares a worker. [The scheduler](../src/engine/engine.js) assigns positions to a pool of single-threaded workers. Each receives the move sequence from the start position. A map buffers out-of-order replies until a contiguous prefix can be graded. The progress counter can therefore lead the annotated move list.

Stopping a session terminates its workers and invalidates late replies. A failed task can be retried by another worker. The basic engine is a separate explicit mode in [offline.js](../src/engine/offline.js).

## Adding a module

Load browser code from `src/` before its consumer in the entry point. The build reads local scripts and styles from the HTML. Worker-only dependencies and other dynamically loaded assets need an explicit entry in [site.cjs](../scripts/site.cjs). Test from the built site to catch missing files.
