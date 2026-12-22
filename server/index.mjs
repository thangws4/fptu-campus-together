// Local/self-hosted host: Node `ws` on /play. Cloudflare uses worker/index.mjs instead.
import { createServer } from 'node:http'
import { WebSocketServer } from 'ws'
import { createGame } from './game.mjs'

const port = Number(process.env.PORT ?? 8787)
const game = createGame()
const sockets = new WebSocketServer({ noServer: true, maxPayload: 2048 })
const http = createServer((_, response) => {
  response.writeHead(426, { 'content-type': 'text/plain; charset=utf-8' }).end('Campus Together: WebSocket /play')
})
http.on('upgrade', (request, socket, head) => {
  if (new URL(request.url ?? '/', 'http://campus').pathname !== '/play') { socket.destroy(); return }
  sockets.handleUpgrade(request, socket, head, client => {
    client.on('error', () => client.terminate())
    game.connect(client, { url: request.url, ip: request.socket.remoteAddress ?? '' })
  })
})
http.listen(port, process.env.HOST ?? '0.0.0.0', () => console.log(`Campus Together · ws://localhost:${http.address().port}/play`))

function stop() {
  game.stop(); sockets.close(); http.close()
}
process.once('SIGINT', stop)
process.once('SIGTERM', stop)
