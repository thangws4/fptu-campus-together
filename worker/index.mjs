// Cloudflare host for the game: one Durable Object runs server/game.mjs for every
// player. The Pages site forwards /play here (functions/play.js); this Worker has no public URL.
import { DurableObject } from 'cloudflare:workers'
import { createGame } from '../server/game.mjs'

const OPEN = 1, CLOSED = 3

// Presents a Workers WebSocket with the `ws` surface the game core expects.
class Socket {
  #ws
  #closed = false
  #handlers = { message: [], close: [], error: [], pong: [] }
  bufferedAmount = 0
  constructor(ws) {
    this.#ws = ws
    ws.addEventListener('message', event => this.#emit('message', event.data, typeof event.data !== 'string'))
    ws.addEventListener('close', () => this.#finish())
    ws.addEventListener('error', () => this.#finish())
  }
  get readyState() { return this.#closed ? CLOSED : this.#ws.readyState }
  on(event, handler) { this.#handlers[event].push(handler) }
  send(data) {
    if (this.readyState !== OPEN) return
    try { this.#ws.send(data) } catch { this.#finish() }
  }
  close(code, reason) {
    try { this.#ws.close(code, reason) } catch {}
    this.#finish()
  }
  terminate() { this.close(1011, 'terminated') }
  // The runtime answers protocol pings itself and reports dead peers as close events.
  ping() { queueMicrotask(() => this.#emit('pong')) }
  #finish() {
    if (this.#closed) return
    this.#closed = true
    this.#emit('close')
  }
  #emit(event, ...args) { for (const handler of this.#handlers[event]) handler(...args) }
}

export class Campus extends DurableObject {
  #game
  async fetch(request) {
    if (request.headers.get('Upgrade')?.toLowerCase() !== 'websocket') {
      return new Response('Campus Together: WebSocket /play', { status: 426 })
    }
    const { 0: client, 1: server } = new WebSocketPair()
    server.accept()
    this.#game ??= createGame()
    this.#game.connect(new Socket(server), { url: request.url, ip: request.headers.get('CF-Connecting-IP') ?? '' })
    return new Response(null, { status: 101, webSocket: client })
  }
}

export default {
  fetch() { return new Response('Not found', { status: 404 }) },
}
