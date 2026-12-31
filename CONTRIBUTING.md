# Contributing to Aftermove

A four-move PGN that reproduces a bug is as valuable as a patch. Beginners can help by checking a phone layout, reducing a failing PGN or improving a confusing instruction.

## Before writing code

1. Search [existing issues](https://github.com/nirajmallik69-ux/aftermove/issues). Describe larger changes first so others can discuss their impact on mobile use, analysis or downloads.
2. Fork the repository and create a branch from `main`, for example `git switch -c fix/castling-replay`.
3. Use Node.js 22 or newer. Run `npm test`. The tests use only built-in modules and work offline.
4. Run `npm start` to build a snapshot and serve it at http://127.0.0.1:8000/. Restart after edits. See the [development guide](docs/DEVELOPMENT.md) for engine setup.

## Making a change

- Keep changes focused. Use two spaces, single quotes in JavaScript and the existing file conventions.
- Keep chess rules independent of the DOM. Add a small PGN regression in [the chess tests](scripts/review.test.cjs) for a rules or grading fix.
- Preserve script order and relative paths. The hosted site runs under a project subdirectory. Update the affected asset's query version in `index.html` when changing a cached script or stylesheet.
- Treat imported names, headers and comments as untrusted text. Avoid including real player data in tests and screenshots.
- Regenerate the opening table from the pinned TSVs. Keep engine binaries, personal games and unrelated generated files out of commits.
- Include the author, license and source for any new assets. See [third-party notices](THIRD_PARTY.md).

## Before opening a pull request

Run `npm test` and `git diff --check`. Follow the relevant [manual checks](docs/DEVELOPMENT.md#manual-checks). Describe the user-visible change, link any related issue and list what you tested. Include both phone and desktop screenshots for layout changes. Mention any checks you could not run.

Contributions to the code use the project's [GPL-3.0-or-later license](LICENSE). Follow the [code of conduct](CODE_OF_CONDUCT.md). Send sensitive concerns through the [security reporting process](SECURITY.md).
