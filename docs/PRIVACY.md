# What leaves the browser?

| Action | Network or storage behavior |
| --- | --- |
| Visit the page | The host serves the app and engine files. The browser can cache the verified WASM in Cache Storage. |
| Paste or upload a PGN | The browser parses the game and runs the analysis locally. The app does not send the PGN to an analysis server. |
| Search Chess.com | The public API receives the username, archive and profile requests. Profile images can load from the provider's image host. |
| Search Lichess | Lichess receives the username or game identifier and relevant profile requests. Flair images can load from lichess1.org. |
| Save a game | The heart control stores a PGN in local storage. Saving another replaces it. Settings such as mute and engine choice also use local storage. |
| Choose a personal sound | The browser checks and stores the clip in IndexedDB when available. Reset restores the default sound. |
| Share a game | The app copies text to the clipboard or downloads a PGN. Inspect the headers and comments before forwarding it. |

On a shared device, unsave the game and reset personal sounds before leaving. Clearing the site's browser data removes local preferences, clips and cached files. It may trigger another engine download and will not remove files already saved to your device.

For public bug reports, replace names and remove dates, event details, links, chat and other identifying information. See [security reporting](../SECURITY.md) for private concerns.
