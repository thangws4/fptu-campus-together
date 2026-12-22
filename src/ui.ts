import { avenue, bounds, buildingDoors, buildings, campusBoundary, courts, landmarks, lakes, paths, pineBank, pineWaterline, swanBank, swanWaterline, type Location, type Point, type Ring } from './world/campus-layout'
import type { Chat, Emote, Profile } from './network'
import type { RoomLayout, RoomRect } from './interiors/types'
import { AvatarEditor, wardrobeMarkup } from './avatar/editor'

const art: Record<string, string> = {
  mark: '<path d="M4 19V8l8-5 8 5v11M8 19v-7h8v7M2 20h20M12 3v6"/>',
  user: '<circle cx="12" cy="8" r="3"/><path d="M5 20v-2a4 4 0 0 1 4-4h6a4 4 0 0 1 4 4v2"/>',
  users: '<circle cx="9" cy="8" r="3"/><path d="M3 20v-2a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v2M16 5a3 3 0 0 1 0 6m1 3a4 4 0 0 1 4 4v2"/>',
  map: '<path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3zM9 3v15m6-12v15"/>',
  compass: '<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5z"/>',
  pin: '<path d="M19 10c0 5-7 10-7 10S5 15 5 10a7 7 0 1 1 14 0Z"/><circle cx="12" cy="10" r="2"/>',
  chat: '<path d="M20 15a3 3 0 0 1-3 3H9l-5 3v-6a3 3 0 0 1-1-2V7a3 3 0 0 1 3-3h11a3 3 0 0 1 3 3zM7 9h10m-10 4h7"/>',
  send: '<path d="m3 11 17-8-7 18-3-8zM10 13l10-10"/>',
  smile: '<circle cx="12" cy="12" r="9"/><path d="M8 14a5 5 0 0 0 8 0M9 9h.01M15 9h.01"/>',
  camera: '<path d="M3 5h5M3 5v5m18-5h-5m5 0v5M3 19h5m-5 0v-5m18 5h-5m5 0v-5"/><circle cx="12" cy="12" r="4"/>',
  key: '<rect x="2" y="5" width="20" height="14" rx="3"/><path d="M6 9h.01m4 0h.01m4 0h.01m4 0h.01M6 13h.01m4 0h.01m4 0h.01m4 0h.01M8 16h8"/>',
  fish: '<path d="M2 12c4-6 10-6 15 0-5 6-11 6-15 0Zm15 0 4-4v8zM7 11h.01"/>',
  x: '<path d="m6 6 12 12M18 6 6 18"/>',
  jump: '<path d="m5 12 7-7 7 7M12 5v15"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-8h.01"/>',
  arrow: '<path d="m9 6 6 6-6 6"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>',
  moon: '<path d="M20.5 14.7A8.9 8.9 0 0 1 9.3 3.5a8.9 8.9 0 1 0 11.2 11.2Z"/>',
}
const icon = (id: string) => `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${art[id]}</svg>`

type Actions = {
  chat(text: string): boolean; emote(kind: Emote): void; visit(location: Location): void;
  overhead(): void; customize(values: Profile): void; fish(): void; cast(): void; feed(): void; jump(): void;
  interact(): void; chooseRooms(): void; enterRoom(room: string): void;
}

const required = <T extends HTMLElement = HTMLElement>(selector: string) => document.querySelector<T>(selector)!

export class CampusUI {
  readonly sceneRoot: HTMLDivElement
  readonly overlays: HTMLDivElement
  readonly joystick: HTMLDivElement
  readonly jumps: HTMLButtonElement
  private readonly chatLog: HTMLDivElement
  private readonly chatInput: HTMLInputElement
  private readonly status: HTMLElement
  private readonly playerCount: HTMLElement
  private readonly fpsLabel: HTMLElement
  private readonly clock: HTMLElement
  private readonly clockTime: HTMLTimeElement
  private clockMinute = -1
  private readonly place: HTMLElement
  private readonly placeName: HTMLElement
  private readonly placeDesc: HTMLElement
  private readonly placeGlyph: HTMLElement
  private readonly placeKicker: HTMLElement
  private readonly fishButton: HTMLButtonElement
  private readonly feedButton: HTMLButtonElement
  private readonly roomAction: HTMLButtonElement
  private readonly roomActionLabel: HTMLElement
  private readonly roomMore: HTMLButtonElement
  private readonly minimap: HTMLButtonElement
  private readonly mapTitle: HTMLElement
  private readonly teleport: HTMLButtonElement
  private readonly map: HTMLCanvasElement
  private readonly mapBackground: HTMLCanvasElement
  private readonly mapContext: CanvasRenderingContext2D
  private readonly mapScale: number
  private markerAnimation?: Animation
  private readonly overview: HTMLButtonElement
  private readonly passport: HTMLDialogElement
  private readonly avatarDialog: HTMLDialogElement
  private readonly avatarEditor: AvatarEditor
  private readonly mapDialog: HTMLDialogElement
  private readonly roomsDialog: HTMLDialogElement
  private readonly enterRoom: Actions['enterRoom']
  private readonly fishing: HTMLElement
  private readonly fishingCaption: HTMLElement
  private readonly fishingScore: HTMLElement
  private readonly fishingBar: HTMLElement
  private readonly fishingWindow: HTMLElement
  private readonly fishingMarker: HTMLElement
  private readonly fishingAction: HTMLButtonElement
  private readonly localName: HTMLElement
  private readonly toastEl: HTMLElement
  private toastTimer?: number

  constructor(root: HTMLElement, actions: Actions, profile: Profile) {
    root.innerHTML = `
      <div id="scene" aria-label="Khuôn viên 3D"></div>
      <div id="labels" aria-label="Người chơi trong tầm nhìn"></div>
      <header class="topbar">
        <div class="brand"><span class="brand-icon">${icon('mark')}</span><div><strong>Campus<span>Together</span></strong><small>50.1 HÒA LẠC · ĐẠI HỌC FPT</small></div></div>
        <div class="top-actions"><div class="network-chip"><span id="connection" class="dot" data-online="false"></span><span id="network-label">Đang kết nối</span><span class="player-count">${icon('users')} <strong id="player-count">1</strong></span></div>
          <button class="button profile-button" data-open="profile" title="Tùy chỉnh nhân vật">${icon('user')} <span id="local-name"></span></button></div>
      </header>
      <div class="place-card" id="place" hidden><div class="place-kicker"><span></span><b id="place-kicker">ĐIỂM ĐẾN TRONG CAMPUS</b></div><div class="place-heading"><span id="place-glyph"></span><h1 id="place-name"></h1></div><p id="place-description"></p><button hidden type="button" id="fish-start" class="button primary">${icon('fish')} Câu cá <kbd>E</kbd></button><button hidden type="button" id="room-action" class="button primary"><span></span><kbd>E</kbd></button><button hidden type="button" id="room-more" class="button primary">Chọn phòng / tầng</button></div>
      <div class="right-tools" aria-label="Công cụ"><button data-open="map" class="square" title="Dịch chuyển" aria-label="Dịch chuyển">${icon('map')}</button><button id="overview" class="square" title="Góc nhìn trên cao (M)" aria-label="Góc nhìn trên cao" aria-pressed="false">${icon('camera')}</button><button data-open="help" class="square" title="Cách chơi" aria-label="Cách chơi">${icon('key')}</button></div>
      <div id="campus-clock" class="campus-clock" aria-label="Giờ trong game" title="Giờ trong game">${icon('sun')}${icon('moon')}<time>--:--</time></div>
      <div id="toast" class="toast" aria-live="polite" hidden></div>
      <button hidden type="button" id="koi-feed" class="button primary" aria-label="Cho cá ăn" aria-keyshortcuts="F">${icon('fish')} Cho cá ăn <kbd>F</kbd></button>
      <section id="fishing" class="fishing" hidden aria-label="Câu cá Hồ Sen"><button id="fish-close" class="small-icon close-fishing" aria-label="Dừng câu cá">${icon('x')}</button><div class="place-kicker"><span></span> HOẠT ĐỘNG · HỒ SEN</div><h2>${icon('fish')} Câu cá</h2><div class="fish-points">Điểm <strong id="fish-score">0</strong></div><p id="fish-caption" aria-live="polite"></p><div id="fish-bar" class="fish-bar" hidden><span id="fish-window"></span><i id="fish-marker"></i></div><button id="fish-action" class="button primary" type="button">Thả câu</button></section>
      <section class="chat" id="chat" aria-label="Khung chat"><button id="chat-toggle" aria-expanded="true" type="button">${icon('chat')} <strong>Chuyện quanh trường</strong><span>KÊNH CHUNG</span></button><div id="chat-content"><div id="chat-log" role="log"><p class="chat-hint">Chào bạn! Hãy gửi lời chào tới mọi người.</p></div><form id="chat-form"><input id="chat-input" aria-label="Tin nhắn" maxlength="120" placeholder="Nhắn gì đó…" autocomplete="off"><button class="small-icon" aria-label="Gửi tin nhắn" title="Gửi tin nhắn">${icon('send')}</button></form></div></section>
      <div class="action-strip"><button id="wave" class="button" title="Vẫy tay (F)" aria-label="Vẫy tay">✋ <span>Vẫy tay</span></button><button id="emotes" class="square" title="Biểu cảm" aria-label="Biểu cảm" aria-expanded="false">${icon('smile')}</button><div id="emote-list" class="emote-list" hidden><button class="button" data-emote="wave">✋ Vẫy tay</button><button class="button" data-emote="heart">♥ Thả tim</button><button class="button" data-emote="dance">♫ Nhảy múa</button><button class="button" data-emote="surprise">😮 Ngạc nhiên</button><button class="button" data-emote="sad">😢 Buồn</button></div></div>
      <button id="minimap" type="button" data-open="map" aria-label="Bản đồ nhỏ, mở dịch chuyển"><div><strong>${icon('compass')} <span id="map-title">BẢN ĐỒ</span></strong><span id="fps">— FPS</span></div><canvas width="240" height="153"></canvas></button>
      <a id="map-credit" href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">© OpenStreetMap</a>
      <div class="desktop-hint"><kbd>W A S D</kbd> Di chuyển <kbd>SHIFT</kbd> Chạy <kbd>SPACE</kbd> Nhảy <span>·</span> Kéo để xoay</div>
      <div id="joystick" aria-label="Cần điều khiển"><i></i></div><button id="jump" class="square" aria-label="Nhảy">${icon('jump')}</button>
      <dialog id="profile-dialog" aria-labelledby="wardrobe-title"><form method="dialog" id="profile-form"><button type="button" class="small-icon modal-close" aria-label="Đóng">${icon('x')}</button><div class="place-kicker"><span></span> HỘ CHIẾU CAMPUS · TỦ ĐỒ</div><h2 id="wardrobe-title">Nhân vật của bạn</h2><p>Tạo phong cách riêng trước khi gặp bạn bè.</p>${wardrobeMarkup}</form></dialog>
      <dialog id="map-dialog"><form method="dialog"><button class="small-icon modal-close" aria-label="Đóng">${icon('x')}</button></form><div class="place-kicker"><span></span> ${landmarks.length} ĐIỂM THAM QUAN</div><h2>Dịch chuyển</h2><p>Chọn một điểm để khám phá khuôn viên.</p><div id="travel-list"></div></dialog>
      <dialog id="rooms-dialog" aria-labelledby="rooms-title"><form method="dialog"><button class="small-icon modal-close" aria-label="Đóng">${icon('x')}</button></form><div class="place-kicker"><span></span> PHÒNG VÀ TẦNG</div><h2 id="rooms-title"></h2><p id="rooms-caption"></p><div id="room-list"></div></dialog>
      <dialog id="help-dialog"><form method="dialog"><button class="small-icon modal-close" aria-label="Đóng">${icon('x')}</button></form><div class="place-kicker"><span></span> BẮT ĐẦU KHÁM PHÁ</div><h2>Cách chơi</h2><dl><div><dt>Di chuyển</dt><dd><kbd>W A S D</kbd> / Cần điều khiển</dd></div><div><dt>Xoay / thu phóng</dt><dd>Kéo / cuộn chuột</dd></div><div><dt>Chạy / nhảy</dt><dd><kbd>Shift</kbd> / <kbd>Space</kbd></dd></div><div><dt>Chat / vẫy tay</dt><dd><kbd>Enter</kbd> / <kbd>F</kbd></dd></div><div><dt>Ngắm khuôn viên</dt><dd><kbd>M</kbd> Góc nhìn trên cao</dd></div><div><dt>Cửa, ghế và câu cá</dt><dd><kbd>E</kbd> hoặc nút tương tác khi đến gần</dd></div></dl></dialog>`
    this.sceneRoot = required('#scene'); this.overlays = required('#labels'); this.joystick = required('#joystick'); this.jumps = required('#jump')
    this.place = required('#place'); this.placeName = required('#place-name'); this.placeDesc = required('#place-description'); this.placeGlyph = required('#place-glyph')
    this.placeKicker = required('#place-kicker')
    this.fishButton = required('#fish-start'); this.fishButton.onclick = actions.fish
    this.feedButton = required('#koi-feed'); this.feedButton.onclick = () => { this.feedButton.blur(); actions.feed() }
    this.roomAction = required('#room-action'); this.roomActionLabel = required('#room-action span')
    this.roomAction.onclick = () => { this.roomAction.blur(); actions.interact() }
    this.roomMore = required('#room-more'); this.roomMore.onclick = actions.chooseRooms
    this.minimap = required('#minimap'); this.mapTitle = required('#map-title'); this.teleport = required('.right-tools [data-open="map"]')
    this.status = required('#network-label'); this.playerCount = required('#player-count'); this.fpsLabel = required('#fps')
    this.clock = required('#campus-clock'); this.clockTime = required('#campus-clock time')
    this.overview = required('#overview'); this.overview.onclick = actions.overhead
    this.toastEl = required('#toast')
    this.fishing = required('#fishing'); this.fishingCaption = required('#fish-caption'); this.fishingScore = required('#fish-score')
    this.fishingBar = required('#fish-bar'); this.fishingWindow = required('#fish-window'); this.fishingMarker = required('#fish-marker')
    this.fishingAction = required('#fish-action'); this.fishingAction.onclick = actions.cast; required('#fish-close').onclick = actions.fish
    this.localName = required('#local-name')
    this.chatLog = required('#chat-log'); this.chatInput = required('#chat-input')
    const chatToggle = required<HTMLButtonElement>('#chat-toggle'), chatContent = required('#chat-content')
    chatToggle.onclick = () => { chatContent.hidden = !chatContent.hidden; chatToggle.setAttribute('aria-expanded', String(!chatContent.hidden)) }
    if (matchMedia('(pointer: coarse)').matches) { chatContent.hidden = true; chatToggle.setAttribute('aria-expanded', 'false') }
    required<HTMLFormElement>('#chat-form').onsubmit = event => {
      event.preventDefault()
      const text = this.chatInput.value.trim()
      if (text && actions.chat(text)) this.chatInput.value = ''
    }
    const emoteButton = required<HTMLButtonElement>('#emotes'), emoteList = required('#emote-list')
    emoteButton.onclick = () => { emoteList.hidden = !emoteList.hidden; emoteButton.setAttribute('aria-expanded', String(!emoteList.hidden)) }
    required('#wave').onclick = () => actions.emote('wave')
    this.jumps.onclick = () => { actions.jump(); this.jumps.blur() }
    for (const button of root.querySelectorAll<HTMLButtonElement>('[data-emote]')) button.onclick = () => {
      actions.emote(button.dataset.emote as Emote); emoteList.hidden = true; emoteButton.setAttribute('aria-expanded', 'false')
    }
    this.avatarDialog = required('#profile-dialog'); this.mapDialog = required('#map-dialog'); this.passport = required('#help-dialog')
    this.avatarEditor = new AvatarEditor(this.avatarDialog, required('#profile-form'), actions.customize)
    this.setProfile(profile)
    this.roomsDialog = required('#rooms-dialog')
    for (const button of root.querySelectorAll<HTMLButtonElement>('[data-open]')) button.onclick = () => {
      const dialog = button.dataset.open === 'map' ? this.mapDialog : button.dataset.open === 'profile' ? this.avatarDialog : this.passport
      dialog.showModal()
      if (dialog === this.avatarDialog) this.avatarEditor.open()
    }
    const groups = new Map<string, HTMLElement>()
    for (const spot of landmarks) {
      let section = groups.get(spot.group)
      if (!section) {
        section = document.createElement('section'); const title = document.createElement('h3'); title.textContent = spot.group
        section.append(title); groups.set(spot.group, section); required('#travel-list').append(section)
      }
      const item = document.createElement('button'); item.className = 'destination'; item.type = 'button'; item.dataset.destination = spot.id
      item.innerHTML = `<span class="travel-glyph"></span><strong></strong>${icon('arrow')}`
      item.querySelector('strong')!.textContent = spot.name; item.querySelector('.travel-glyph')!.textContent = spot.icon
      item.onclick = () => { this.mapDialog.close(); actions.visit(spot) }; section.append(item)
    }
    this.map = required('#minimap canvas'); this.mapContext = this.map.getContext('2d')!
    this.mapScale = Math.min((this.map.width - 16) / (bounds.east - bounds.west), (this.map.height - 12) / (bounds.south - bounds.north))
    this.mapBackground = document.createElement('canvas'); this.mapBackground.width = this.map.width; this.mapBackground.height = this.map.height
    this.drawMapBackground()
    this.enterRoom = actions.enterRoom
  }

  private mapX(x: number) { return this.map.width / 2 + (x - (bounds.west + bounds.east) / 2) * this.mapScale }
  private mapY(z: number) { return this.map.height / 2 + (z - (bounds.north + bounds.south) / 2) * this.mapScale }
  private drawMapBackground() {
    const c = this.mapBackground.getContext('2d')!, w = this.map.width, h = this.map.height
    const trace = (ring: Ring) => {
      ring.forEach(([x, z], i) => i ? c.lineTo(this.mapX(x), this.mapY(z)) : c.moveTo(this.mapX(x), this.mapY(z)))
      c.closePath()
    }
    c.fillStyle = '#dce6ce'; c.fillRect(0, 0, w, h)
    c.fillStyle = '#cbdcb6'; c.beginPath(); trace(campusBoundary); c.fill()
    c.strokeStyle = '#b8cfa5'; c.lineWidth = .6
    for (let i = 16; i < w; i += 18) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i, h); c.stroke() }
    for (let i = 16; i < h; i += 18) { c.beginPath(); c.moveTo(0, i); c.lineTo(w, i); c.stroke() }
    for (const path of [...paths, avenue]) {
      c.strokeStyle = path.width === 30 ? '#e1af87' : '#f1e4cb'; c.lineWidth = Math.max(1.3, path.width * this.mapScale); c.lineJoin = 'round'
      c.beginPath(); path.points.forEach(([x, z], i) => i ? c.lineTo(this.mapX(x), this.mapY(z)) : c.moveTo(this.mapX(x), this.mapY(z))); c.stroke()
    }
    for (const f of lakes) {
      c.fillStyle = f === pineBank ? '#8eab80' : f === swanBank ? '#85aaa0' : '#72a9a1'
      c.beginPath(); trace(f === pineBank ? pineWaterline : f === swanBank ? swanWaterline : f.outline)
      for (const island of f.holes) trace(island)
      c.fill('evenodd')
    }
    for (const f of [...courts, ...buildings]) {
      if (!f.outline) continue
      c.fillStyle = 'type' in f ? f.type === 'basket' || f.type === 'volley' ? '#81a6cf' : '#95b57a' : f.id === 'alpha' ? '#f0cb9d' : '#f1efda'
      c.beginPath(); trace(f.outline); c.fill()
    }
    const entranceCounts = new Map<string, number>()
    for (const { building } of buildingDoors) entranceCounts.set(building, (entranceCounts.get(building) ?? 0) + 1)
    for (const f of landmarks) {
      if ((entranceCounts.get(f.id) ?? 0) > 1) continue
      const highlighted = ['sen', 'sung', 'thien-nga', 'gate', 'avenue', 'vo-duong'].includes(f.id)
      const x = this.mapX(f.at[0]), y = this.mapY(f.at[1])
      c.fillStyle = highlighted ? '#bc6742' : '#82916e'
      c.beginPath(); c.arc(x, y, highlighted ? 2.4 : 1.05, 0, Math.PI * 2); c.fill()
      if (f.id === 'vo-duong' || f.id === 'sung' || f.id === 'thien-nga') {
        c.font = 'bold 8px system-ui'; c.strokeStyle = '#f6f0dc'; c.lineWidth = 2.25
        const xx = x - c.measureText(f.name).width / 2
        c.strokeText(f.name, xx, y - 4); c.fillStyle = '#755344'; c.fillText(f.name, xx, y - 4)
      }
    }
    c.fillStyle = '#9b4d30'
    for (const door of buildingDoors) {
      if (entranceCounts.get(door.building) === 1) continue
      c.save(); c.translate(this.mapX(door.at[0]), this.mapY(door.at[1])); c.rotate(-door.yaw)
      c.fillRect(-1.6, -1, 3.2, 2); c.restore()
    }
    c.font = 'bold 8px system-ui'; c.fillStyle = '#355846'; c.fillText('B', 228, 12); c.fillText('▲', 228, 21)
  }

  updateMap(x: number, z: number, yaw: number, remotes: Iterable<{ at: Point }>, room?: RoomLayout, feet = 0) {
    const c = this.mapContext
    let px: number, py: number, scale: number
    if (room) {
      scale = Math.min((this.map.width - 24) / room.size[0], (this.map.height - 18) / room.size[1])
      px = this.map.width / 2 - (room.center?.[0] ?? 0) * scale
      py = this.map.height / 2 - (room.center?.[1] ?? 0) * scale
      c.fillStyle = '#e9e6da'; c.fillRect(0, 0, this.map.width, this.map.height)
      c.strokeStyle = '#a0aa96'; c.lineWidth = 1
      const rect = ([x1, z1, x2, z2]: RoomRect, color: string) => {
        c.fillStyle = color; c.beginPath(); c.rect(px + x1 * scale, py + z1 * scale, (x2 - x1) * scale, (z2 - z1) * scale); c.fill(); c.stroke()
      }
      for (const rectBounds of room.walkable) rect(rectBounds, '#f8f5e9')
      const upper = room.floorLevels?.find(level => level.suspended)?.height
      if (upper) this.mapTitle.textContent = feet >= upper - .01 ? 'TẦNG 2' : feet > .8 ? 'CẦU THANG' : 'TẦNG 1'
      if (room.floorLevels) {
        c.globalCompositeOperation = 'multiply'
        for (const { footprint: [x1, z1, x2, z2], height, rise, suspended } of room.floorLevels) {
          if (suspended && feet < height) continue
          const top = Math.max(height, rise?.to ?? height)
          c.fillStyle = top > 0 ? `rgba(83, 116, 93, ${Math.min(.48, .08 + top * .18)})` : 'rgba(92, 138, 165, .12)'
          c.fillRect(px + x1 * scale, py + z1 * scale, (x2 - x1) * scale, (z2 - z1) * scale)
        }
        c.globalCompositeOperation = 'source-over'
      }
      for (const collider of room.colliders) {
        if (room.center && (collider.bottom > feet + 1.3 || collider.top <= feet)) continue
        rect(collider.footprint, '#c9c5af')
      }
      c.fillStyle = '#6f967e'
      if (room.exit.height === undefined || Math.abs(feet - room.exit.height) < .8)
        c.fillRect(px + room.exit.at[0] * scale - 5, py + room.exit.at[1] * scale - 2, 10, 4)
      for (const link of room.links ?? []) c.fillRect(px + link.at[0] * scale - 5, py + link.at[1] * scale - 2, 10, 4)
    } else {
      c.drawImage(this.mapBackground, 0, 0)
      scale = this.mapScale; px = this.mapX(0); py = this.mapY(0)
    }
    for (const p of remotes) {
      c.fillStyle = '#5378b2'; c.strokeStyle = '#f5f4e5'; c.lineWidth = 1.3; c.beginPath(); c.arc(px + p.at[0] * scale, py + p.at[1] * scale, 3, 0, Math.PI * 2); c.fill(); c.stroke()
    }
    c.save(); c.translate(px + x * scale, py + z * scale); c.rotate(-yaw + Math.PI)
    c.fillStyle = '#f07f43'; c.strokeStyle = '#fff7e6'; c.lineWidth = 1.6
    c.beginPath(); c.moveTo(0, -5.7); c.lineTo(4, 4); c.lineTo(0, 2.5); c.lineTo(-4, 4); c.closePath(); c.fill(); c.stroke(); c.restore()
  }

  setProfile(profile: Profile) {
    this.localName.textContent = profile.name
    this.avatarEditor.setProfile(profile)
  }
  setConnection(online: boolean, count: number) {
    required('#connection').dataset.online = String(online); this.status.textContent = online ? 'Trực tuyến' : 'Chơi ngoại tuyến'; this.playerCount.textContent = String(count)
  }
  gameTime(minute: number) {
    if (this.clockMinute === minute) return
    this.clockMinute = minute
    const label = `${String(Math.floor(minute / 60)).padStart(2, '0')}:${String(minute % 60).padStart(2, '0')}`
    this.clockTime.dateTime = label; this.clockTime.textContent = label
    this.clock.dataset.night = String(minute < 6 * 60 || minute >= 18.5 * 60)
  }

  fps(value: number, drawCalls: number, triangles: number) {
    this.fpsLabel.textContent = `${Math.round(value)} FPS`; this.fpsLabel.dataset.drawCalls = String(drawCalls)
    this.fpsLabel.dataset.triangles = String(triangles)
    this.fpsLabel.dataset.area = this.sceneRoot.dataset.area ?? 'outdoor'
  }
  overhead(on: boolean) { this.overview.setAttribute('aria-pressed', String(on)) }
  feedAction(show: boolean, disabled: boolean) {
    if (this.feedButton.hidden === show) this.feedButton.hidden = !show
    if (this.feedButton.disabled !== disabled) this.feedButton.disabled = disabled
  }
  placeAt(place?: Location, fishing = false, indoor = false) {
    this.place.hidden = !place
    if (!place) return
    this.placeName.textContent = place.name; this.placeDesc.textContent = place.description; this.placeGlyph.textContent = place.icon
    this.placeKicker.textContent = indoor ? 'TRONG TÒA NHÀ' : 'ĐIỂM ĐẾN TRONG CAMPUS'
    this.fishButton.hidden = indoor || place.id !== 'sen' || fishing
  }
  interaction(label = '', more = false, waiting = false) {
    this.roomAction.hidden = !label; this.roomMore.hidden = !more
    this.roomAction.disabled = this.roomMore.disabled = waiting
    if (this.roomActionLabel.textContent !== label) {
      this.roomActionLabel.textContent = label
      this.roomAction.setAttribute('aria-label', label)
    }
  }
  areaAt(room?: RoomLayout) {
    this.teleport.disabled = this.overview.disabled = this.minimap.disabled = !!room
    this.sceneRoot.dataset.area = room?.id ?? 'outdoor'
    this.minimap.setAttribute('aria-label', room ? `Sơ đồ ${room.name}` : 'Bản đồ nhỏ, mở dịch chuyển')
    this.mapTitle.textContent = room ? `TẦNG ${room.floor}` : 'BẢN ĐỒ'
    if (room) this.mapDialog.close()
    this.roomsDialog.close()
  }
  chooseRooms(building: string, rooms: readonly RoomLayout[]) {
    required('#rooms-title').textContent = building
    required('#rooms-caption').textContent = rooms.length ? 'Chọn phòng bạn muốn tới.' : 'Tòa nhà này chưa có phòng mở để tham quan.'
    const list = required('#room-list')
    list.replaceChildren()
    for (const room of rooms) {
      const item = document.createElement('button')
      item.className = 'button primary'; item.type = 'button'
      item.textContent = `Tầng ${room.floor} · ${room.name}`
      item.onclick = () => { this.roomsDialog.close(); this.enterRoom(room.id) }
      list.append(item)
    }
    this.roomsDialog.showModal()
  }
  appendChat(message: Chat, local: boolean) {
    const line = document.createElement('p'), emphasis = document.createElement('b'), name = document.createElement('bdi'), content = document.createElement('bdi')
    name.textContent = message.name; emphasis.append(name); if (local) emphasis.className = 'mine'
    content.textContent = message.text
    line.append(emphasis, ' ', content); this.chatLog.append(line)
    if (this.chatLog.childElementCount > 48) this.chatLog.firstElementChild?.remove()
    this.chatLog.scrollTop = this.chatLog.scrollHeight
  }
  focusChat() {
    const toggle = required<HTMLButtonElement>('#chat-toggle')
    if (required('#chat-content').hidden) toggle.click()
    this.chatInput.focus()
  }
  showFishing(show: boolean) { this.fishing.hidden = !show; if (!show) this.markerAnimation?.cancel() }
  fishState(text: string, score: number, action: string, moving: boolean, a = 0, b = 0) {
    this.fishingCaption.textContent = text; this.fishingScore.textContent = String(score); this.fishingAction.textContent = action
    if (!moving) this.markerAnimation?.cancel()
    this.fishingBar.hidden = !moving; this.fishingWindow.style.left = `${a * 100}%`; this.fishingWindow.style.width = `${(b - a) * 100}%`
  }
  animateFishMarker(start: number, duration: number) {
    this.markerAnimation?.cancel()
    this.markerAnimation = this.fishingMarker.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(100%)' }], { duration, iterations: Infinity })
    this.markerAnimation.startTime = start
  }
  toast(message: string) {
    this.toastEl.textContent = message; this.toastEl.hidden = false
    window.clearTimeout(this.toastTimer); this.toastTimer = window.setTimeout(() => { this.toastEl.hidden = true }, 2900)
  }
}

