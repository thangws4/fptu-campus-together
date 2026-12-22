import type { Profile } from './avatar/profile'
import type { RoomReturn } from './interiors/types'
import type { WildlifeFeed, WildlifeSnapshot } from './world/wildlife-layout'
export type { Profile } from './avatar/profile'

export type Motion = 'idle' | 'walk' | 'run' | 'jump' | 'sit' | 'lie'
export type Emote = 'wave' | 'dance' | 'heart' | 'surprise' | 'sad'
export type Pose = { x: number; y: number; z: number; yaw: number; motion: Motion }
export type PlayerPose = Pose & { id: string }
export type Chat = { type: 'chat'; id: string; name: string; text: string }
export type ResumeState = { area: string; x: number; y: number; z: number; yaw: number; seat?: string }
type Incoming = { type: 'welcome'; id: string; area: string; pose: Pose; serverTime: number; resume: string; resumed: boolean }
  | { type: 'snapshot'; area: string; ids: string[]; poses: PlayerPose[] }
  | { type: 'area'; area: string; pose: Pose; roomReturn?: RoomReturn } | { type: 'seat'; area: string; pose: Pose }
  | { type: 'position'; area: string; x: number; z: number }
  | { type: 'profile'; id: string; profile: Profile } | { type: 'notice'; code: string; text: string }
  | Chat | { type: 'emote'; id: string; emote: Emote } | { type: 'leave'; id: string }
  | WildlifeSnapshot | WildlifeFeed

export class Network {
  id: string | undefined
  private socket?: WebSocket
  private retry = 1400
  private token?: string
  private offline?: number
  private idle = false
  constructor(private profile: Profile, private onMessage: (message: Incoming) => void, private onStatus: (online: boolean) => void,
    private resumeState: () => ResumeState) {
    this.connect()
  }
  private connect() {
    const secure = location.protocol === 'https:'
    const url = new URL(import.meta.env.VITE_WS_URL || `${secure ? 'wss' : 'ws'}://${location.host}/play`)
    if (this.token) {
      const { area, x, y, z, yaw, seat } = this.resumeState()
      url.search = new URLSearchParams({ resume: this.token, area, x: String(x), y: String(y), z: String(z), yaw: String(yaw), ...seat && { seat } }).toString()
    }
    const socket = this.socket = new WebSocket(url)
    socket.onmessage = event => {
      const message: Incoming = JSON.parse(event.data)
      if (message.type === 'welcome') {
        window.clearTimeout(this.offline); this.offline = undefined
        this.id = message.id; this.token = message.resume; this.retry = 1400; this.setProfile(this.profile); this.onStatus(true)
      }
      this.onMessage(message)
    }
    socket.onclose = event => {
      const wasOnline = this.id !== undefined
      this.id = undefined
      if (event.code === 4000) {
        // The server closed an idle tab; reconnect (in place) only when the player is back.
        this.idle = true; this.goOffline()
        this.onMessage({ type: 'notice', code: 'idle', text: 'Đã ngắt vì không hoạt động 10 phút. Bấm phím hoặc chạm màn hình để vào lại.' })
        return
      }
      if (wasOnline) {
        // Hosted sockets are recycled every few minutes: reconnect at once and only
        // report offline if the resume does not land quickly.
        this.offline ??= window.setTimeout(() => this.goOffline(), 3000)
        window.setTimeout(() => this.connect(), 250)
        return
      }
      if (this.offline === undefined) this.goOffline()
      window.setTimeout(() => this.connect(), this.retry)
      this.retry = Math.min(8000, this.retry * 1.65)
    }
  }
  private goOffline() {
    window.clearTimeout(this.offline); this.offline = undefined
    this.onStatus(false)
  }
  wake() {
    if (!this.idle) return
    this.idle = false; this.connect()
  }
  private send(message: object) {
    if (!this.id || this.socket?.readyState !== WebSocket.OPEN) return false
    this.socket.send(JSON.stringify(message)); return true
  }
  setProfile(profile: Profile) { this.profile = profile; this.send({ type: 'profile', ...profile }) }
  pose(area: string, pose: Pose) { this.send({ type: 'pose', area, ...pose }) }
  travel(location: string) { this.send({ type: 'travel', location }) }
  enter(area: string, room: string, viaLink?: true) { return this.send({ type: 'enter', area, room, viaLink }) }
  exit(area: string) { return this.send({ type: 'exit', area }) }
  seat(area: string, seat?: string) { return this.send({ type: 'seat', area, seat }) }
  chat(text: string) { return this.send({ type: 'chat', text }) }
  feedWildlife() { return this.send({ type: 'wildlife-feed' }) }
  emote(emote: Emote) { return this.send({ type: 'emote', emote }) }
}
