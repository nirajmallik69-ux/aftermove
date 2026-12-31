# Getting help

Start with [Aftermove](https://nirajmallik69-ux.github.io/aftermove/) and **Try a sample game**. If the sample works, the problem may be specific to your provider or the game file.

| Symptom | What to check |
| --- | --- |
| First launch stalls | The full engine needs about 95 MiB. Check connectivity and storage, then use Retry. Private browsing or clearing site data may trigger a new download. |
| No Chess.com results | Check the username and archive month. For an unavailable game, export a single PGN from the provider. |
| Lichess link fails | Use a public, finished standard game. A study or private game can be imported as a standard PGN if available. |
| A move cannot be read | Try one game from the normal initial position with standard algebraic moves. Look at the first rejected move and the preceding turn. |
| Review is slow | Open analysis settings and choose depth 14. Use Stop to cancel an active review. Device speed, game length and browser memory all affect timing. |
| Grades differ from another site | See [how reviews work](docs/REVIEW.md) for the opening rules, search limits and score estimates. |
| Sound is missing | Check the speaker control, browser playback permissions and custom clips. The default contributor build synthesizes move sounds. |

If the problem persists, [search existing issues](https://github.com/nirajmallik69-ux/aftermove/issues) or [open a report](https://github.com/nirajmallik69-ux/aftermove/issues/new/choose). Include the browser, device, steps and expected result. Remove personal information. For sensitive problems use [private disclosure](SECURITY.md).
