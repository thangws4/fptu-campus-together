// /play: hand the WebSocket to the single shared room in the game Worker (worker/index.mjs).
export function onRequest({ request, env }) {
  // The hint places the room near Vietnamese players when it is first created.
  return env.CAMPUS.get(env.CAMPUS.idFromName('campus'), { locationHint: 'apac' }).fetch(request)
}
