importScripts('../core/chess.js')
onmessage = e => postMessage(search(e.data, 2))
