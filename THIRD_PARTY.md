# Credits and distribution

Aftermove code is maintained by Aftermove contributors under [GPL-3.0-or-later](LICENSE). The project is independent of Chess.com, Lichess and the Stockfish team.

| Component | Source and terms | Where it appears |
| --- | --- | --- |
| Stockfish 19 | [Stockfish developers](https://github.com/official-stockfish/Stockfish), [Stockfish.js contributors](https://github.com/nmrugg/stockfish.js/tree/v19.0.2), GPLv3 | The build downloads the unmodified single-thread JS and WASM [release files](https://github.com/nmrugg/stockfish.js/releases/tag/v19.0.2). |
| Opening names and lines | [Lichess chess-openings, revision 468fab6](https://github.com/lichess-org/chess-openings/tree/468fab651fdf9d85683f1536b60a90c069b45c32), CC0 | Generated lookup table in `src/core/opening-data.js`. |
| Recorded sound effects | User-supplied MP3s in `audio/`. No redistribution license is documented here. | The existing hosted site uses these cues. The default build excludes them and uses Web Audio for moves. |

The [Stockfish.js source and build instructions](https://github.com/nmrugg/stockfish.js/tree/v19.0.2) match the pinned release. Keep these references, the applicable license texts and access to the matching source with any distribution. Aftermove source is available [on GitHub](https://github.com/nirajmallik69-ux/aftermove).

## Packaging

Use the default build for a distribution without the recorded effects. The raw repository and its ZIP still include those files. Verify the rights to each recording before redistributing it. Custom clips selected in Settings stay on the visitor's device.

The app requests public game data and profile images from the selected provider. Those responses are outside the code license. Use anonymized examples for public reports.
