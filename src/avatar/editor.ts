import * as T from 'three'
import { Avatar } from '../avatar'
import { appearanceOf, choices, readProfile, sourceOutfit, type Appearance, type AvatarChoices, type Profile } from './profile'
import './editor.css'

const labels = {
  body: 'Nhân vật', hairStyle: 'Kiểu tóc', skin: 'Màu da', eyes: 'Màu mắt',
  top: 'Áo', onePiece: 'Đồ liền', bottom: 'Quần & váy', shoes: 'Giày', hat: 'Mũ & tóc', glasses: 'Kính', accessory: 'Phụ kiện',
} satisfies Record<keyof AvatarChoices, string>
const skinNames = ['Da như mẫu', 'Hồng đào', 'Sáng', 'Mật ong', 'Nâu ấm', 'Ca cao']
const eyeNames = ['Mắt như mẫu', 'Nâu đậm', 'Hổ phách', 'Xanh ngọc', 'Xanh dương', 'Tím']
const hairColors = [sourceOutfit.hair, '#30252a', '#694131', '#a15a42', '#de9d5f', '#655880', '#737d83']
const outfitColors = ['#e68155', '#f4bf6c', '#f0dfca', '#d988a2', '#86b7a5', '#789ecd', '#685e83', '#353947']
const colorFields = {
  hair: hairColors, shirt: outfitColors, pants: outfitColors, onePieceColor: outfitColors,
  shoesColor: outfitColors, hatColor: outfitColors, glassesColor: outfitColors, accessoryColor: outfitColors,
}
const tabs = [
  ['style', 'Ngoại hình', '◉'], ['top', labels.top, '▰'], ['onePiece', labels.onePiece, '❋'], ['bottom', labels.bottom, '▥'],
  ['shoes', labels.shoes, '◒'], ['hat', labels.hat, '⌒'], ['glasses', labels.glasses, '∞'], ['accessory', labels.accessory, '✦'],
] as const
const itemIcons: Partial<Record<keyof AvatarChoices, Record<string, string>>> = {
  top: { casual: '▰', fpt: 'FPT', polo: '⌄', shirtTie: '♢', fptJacket: 'FPT', hoodie: '♧', bear: 'ʕ•ᴥ•ʔ', formal: '◇', bomber: '✧', cardigan: '⋮', turtleneck: '▤', stripes: '≡', sport: '⚑' },
  onePiece: { babydoll: '♢', pinafore: '♧', pajamas: '≋', aodai: '❀' },
  bottom: { jeans: '▥', ripped: '⦙', shorts: '▪▪', pleated: '▧', joggers: '∥', overalls: '╫', slacks: 'Ⅱ', chinos: '‖' },
  shoes: { sneakers: '◒', campusSneakers: '➟', slippers: 'ʕ•ᴥ•ʔ', boots: '╙', flats: '✿', sandals: '⌇', loafers: '◗', trainers: '➠' },
  hat: { beanie: '▨', bucket: '⏜', beret: '◠', cap: '⌐', ears: '𐙚', bow: '⋈' },
  glasses: { round: '○–○', sun: '●–●', heart: '♥–♥' },
  accessory: { bearBag: 'ʕ•ᴥ•ʔ', backpack: '▣', mask: '▱', heart: '♥', headphones: '♬', scarf: '≈', badge: '▧', student: '▣✦' },
}

function pick<K extends keyof AvatarChoices>(name: K) {
  const entries = Object.entries(choices[name])
  const swatch = name === 'skin' || name === 'eyes'
  const icons = itemIcons[name]
  return `<fieldset class="wardrobe-field"><legend>${labels[name]}</legend><div class="wardrobe-options${swatch ? ' wardrobe-swatches' : icons ? ' wardrobe-items' : ''}">${entries.map(([key, value], index) => {
    const text = name === 'skin' ? skinNames[index] : name === 'eyes' ? eyeNames[index] : value
    const preview = swatch ? `<i aria-hidden="true" style="--swatch:${value}"></i>` : icons ? `<b aria-hidden="true">${icons[key] ?? '—'}</b>` : ''
    return `<label class="wardrobe-choice" title="${text}"><input type="radio" name="${name}" value="${key}"><span>${preview}<strong>${text}</strong></span></label>`
  }).join('')}</div></fieldset>`
}

function color(name: keyof typeof colorFields, label: string) {
  const preset = (i: number) => name === 'hair' && i === 0 ? 'Màu tóc như mẫu' : `${label} ${i + 1}`
  return `<fieldset class="wardrobe-field" data-palette="${name}"><legend>${label}</legend><div class="wardrobe-options wardrobe-palette">${colorFields[name].map((hex, i) => `<button type="button" data-color="${name}" data-hex="${hex}" style="--swatch:${hex}" aria-label="${preset(i)}" title="${preset(i)}" aria-pressed="false"></button>`).join('')}<input type="color" name="${name}" aria-label="${label} tùy chỉnh" title="Màu tùy chỉnh"></div></fieldset>`
}

export const wardrobeMarkup = `
  <div class="wardrobe-grid">
    <section class="wardrobe-preview" aria-label="Xem trước nhân vật">
      <div class="wardrobe-preview-stage" tabindex="0" aria-label="Xoay nhân vật bằng phím trái và phải"></div>
      <span class="wardrobe-preview-label" aria-hidden="true">↔ &nbsp; Kéo để xoay</span>
      <div class="wardrobe-rotate"><button type="button" data-rotate="-1" aria-label="Xoay sang trái">↶</button><button type="button" data-rotate="1" aria-label="Xoay sang phải">↷</button></div>
    </section>
    <div class="wardrobe-controls">
      <label class="name-field" for="profile-name">Tên hiển thị<input id="profile-name" name="name" required minlength="1" maxlength="23" autocomplete="off"></label>
      <div class="wardrobe-tabs" aria-label="Danh mục">${tabs.map(([id, label, icon]) =>
        `<button type="button" data-category="${id}" aria-controls="wardrobe-${id}" aria-pressed="${id === 'style'}"><span aria-hidden="true">${icon}</span>${label}</button>`).join('')}</div>
      <section id="wardrobe-style" data-wardrobe="style">${pick('body')}
        <p data-schoolboy hidden class="wardrobe-hint">Nhân vật nam dùng nguyên mẫu Chibi Anime Schoolboy của Mint (CC0). Tóc, màu sắc, trang phục và ba lô đi liền với mẫu. Bạn vẫn có thể đổi tên và dùng biểu cảm. Chọn Nữ để tiếp tục chỉnh diện mạo đã lưu.</p>
        <p data-campus-character hidden class="wardrobe-hint">Ngoại hình và phụ kiện cố định. Dùng cử chỉ để thể hiện cảm xúc. Chọn Nữ để mở lại tủ đồ đã lưu.</p>
        <div data-custom>${pick('hairStyle')}${pick('skin')}${pick('eyes')}${color('hair', 'Màu tóc')}</div></section>
      <section id="wardrobe-top" data-wardrobe="top" hidden>${pick('top')}${color('shirt', 'Màu áo')}</section>
      <section id="wardrobe-onePiece" data-wardrobe="onePiece" hidden>${pick('onePiece')}<p class="wardrobe-hint">Đồ liền thay cả áo và quần. Chọn lại áo hoặc quần để mặc đồ rời.</p>${color('onePieceColor', 'Màu đồ liền')}</section>
      <section id="wardrobe-bottom" data-wardrobe="bottom" hidden>${pick('bottom')}${color('pants', 'Màu quần')}</section>
      <section id="wardrobe-shoes" data-wardrobe="shoes" hidden>${pick('shoes')}${color('shoesColor', 'Màu giày')}</section>
      <section id="wardrobe-hat" data-wardrobe="hat" hidden>${pick('hat')}${color('hatColor', 'Màu mũ')}</section>
      <section id="wardrobe-glasses" data-wardrobe="glasses" hidden>${pick('glasses')}${color('glassesColor', 'Màu gọng')}</section>
      <section id="wardrobe-accessory" data-wardrobe="accessory" hidden>${pick('accessory')}${color('accessoryColor', 'Màu phụ kiện')}</section>
    </div>
  </div>
  <div class="wardrobe-footer"><button type="button" class="button" data-random>⚄ &nbsp; Ngẫu nhiên</button><button type="button" class="button" data-source>Dùng diện mạo mẫu</button><button class="button primary" value="save">Lưu nhân vật</button></div>
  <p class="wardrobe-hint">Nhân vật nữ chuyển thể từ <a href="https://sketchfab.com/3d-models/malfoid-chibi-draco-malfoy-25dce601e17945a89fac8381fab5f7cc" target="_blank" rel="noopener noreferrer">Malfoid Chibi</a> · 0x00001337 · <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer">CC BY 4.0</a>.</p>`

const radians = Math.PI / 4

export class AvatarEditor {
  private readonly stage: HTMLElement
  private readonly name: HTMLInputElement
  private readonly swatches: NodeListOf<HTMLButtonElement>
  private readonly shirtPalette: HTMLFieldSetElement
  private readonly onePiecePalette: HTMLFieldSetElement
  private readonly categories: NodeListOf<HTMLButtonElement>
  private readonly sections: NodeListOf<HTMLElement>
  private readonly reducedMotion = matchMedia('(prefers-reduced-motion: reduce)')
  private renderer?: T.WebGLRenderer
  private scene?: T.Scene
  private camera?: T.PerspectiveCamera
  private avatar?: Avatar
  private pending?: Profile
  private saved?: Profile
  private goal = -.26
  private yaw = this.goal
  private lastTime = 0
  private raf = 0
  private pointer = -1
  private lastX = 0
  private readonly sizeObserver = new ResizeObserver(() => this.resize())

  constructor(private readonly dialog: HTMLDialogElement, private readonly form: HTMLFormElement, customize: (profile: Profile) => void) {
    this.stage = form.querySelector('.wardrobe-preview-stage')!
    this.name = form.querySelector('#profile-name')!
    this.swatches = form.querySelectorAll('[data-color]')
    this.shirtPalette = form.querySelector('[data-palette="shirt"]')!
    this.onePiecePalette = form.querySelector('[data-palette="onePieceColor"]')!
    form.querySelector<HTMLButtonElement>('.modal-close')!.onclick = () => dialog.close()
    this.categories = form.querySelectorAll('[data-category]')
    this.sections = form.querySelectorAll('[data-wardrobe]')
    const onePiece = form.elements.namedItem('onePiece') as RadioNodeList
    const restoreSeparates = (input: HTMLInputElement) => {
      if ((input.name !== 'top' && input.name !== 'bottom') || onePiece.value === 'none') return false
      onePiece.value = 'none'
      return true
    }
    form.addEventListener('input', event => {
      const input = event.target as HTMLInputElement
      if (input === this.name) this.name.setCustomValidity('')
      else if (input.name === 'body' && input.checked) {
        // Hidden controls still participate in FormData. Only the body changes.
        this.updatePreview()
      } else { restoreSeparates(input); this.updatePreview() }
    })
    form.addEventListener('click', event => {
      if (event.target instanceof HTMLInputElement && event.target.checked && restoreSeparates(event.target)) this.updatePreview()
    })
    form.onsubmit = event => {
      const profile = readProfile(Object.fromEntries(new FormData(form)))
      if (!profile) { event.preventDefault(); this.name.setCustomValidity('Hãy nhập tên nhân vật.'); this.name.reportValidity(); return }
      customize(profile)
    }
    for (const button of this.categories) button.onclick = () => {
      const current = button.dataset.category
      for (const tab of this.categories) tab.setAttribute('aria-pressed', String(tab === button))
      for (const section of this.sections) section.hidden = section.dataset.wardrobe !== current
    }
    for (const button of this.swatches) button.onclick = () => {
      const input = this.form.elements.namedItem(button.dataset.color!) as HTMLInputElement
      input.value = button.dataset.hex!; this.updatePreview()
    }
    form.querySelector<HTMLButtonElement>('[data-random]')!.onclick = () => this.randomize()
    form.querySelector<HTMLButtonElement>('[data-source]')!.onclick = () => this.fill(appearanceOf({ name: this.name.value, ...sourceOutfit }))
    for (const button of form.querySelectorAll<HTMLButtonElement>('[data-rotate]')) button.onclick = () => { this.goal += Number(button.dataset.rotate) * radians }
    this.stage.onkeydown = event => {
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
      event.preventDefault(); this.goal += (event.key === 'ArrowRight' ? 1 : -1) * radians
    }
    this.stage.onpointerdown = event => {
      if (!event.isPrimary || event.button !== 0) return
      this.pointer = event.pointerId; this.lastX = event.clientX; this.stage.setPointerCapture(event.pointerId)
    }
    this.stage.onpointermove = event => {
      if (this.pointer !== event.pointerId) return
      this.goal += (event.clientX - this.lastX) * .014; this.lastX = event.clientX
    }
    this.stage.onlostpointercapture = () => { this.pointer = -1 }
    dialog.addEventListener('close', () => {
      cancelAnimationFrame(this.raf); this.sizeObserver.disconnect(); this.lastTime = 0
      this.name.setCustomValidity(''); this.setProfile(this.saved!)
    })
  }

  setProfile(profile: Profile) {
    this.saved = profile; this.name.value = profile.name
    this.fill(appearanceOf(profile))
  }

  open() {
    if (!this.renderer) {
      try {
        this.renderer = new T.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' })
      } catch {
        this.stage.textContent = 'Không thể mở xem trước 3D.'; return
      }
      this.stage.textContent = ''
      this.scene = new T.Scene(); this.camera = new T.PerspectiveCamera(32, 1, .1, 14)
      this.camera.position.y = Avatar.height * .74
      const key = new T.DirectionalLight(0xffe8d3, 1.7); key.position.set(-4, 6, 4)
      const rim = new T.DirectionalLight(0xbccfff, 1.15); rim.position.set(2, 4, -4)
      this.scene.add(new T.HemisphereLight(0xfff4ec, 0xc3a9aa, 1.9), key, rim)
      this.renderer.toneMapping = T.ACESFilmicToneMapping; this.renderer.toneMappingExposure = 1.06
      this.renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5))
      this.stage.append(this.renderer.domElement)
      this.avatar = new Avatar(this.saved!, true); this.scene.add(this.avatar.root)
    } else this.avatar!.retryKit()
    this.sizeObserver.observe(this.stage); this.resize()
    this.raf = requestAnimationFrame(this.render)
  }

  private resize() {
    const { clientWidth: w, clientHeight: h } = this.stage
    if (!w || !h) return
    const camera = this.camera!
    camera.aspect = w / h
    camera.position.z = Avatar.height * Math.max(2.2, 1.48 / camera.aspect)
    camera.lookAt(0, Avatar.height / 2, 0); camera.updateProjectionMatrix(); this.renderer!.setSize(w, h, false)
  }

  private render = (ms: number) => {
    if (!this.dialog.open) return
    const time = ms / 1000, delta = this.lastTime ? Math.min(.05, time - this.lastTime) : .016
    this.lastTime = time
    const avatar = this.avatar!
    if (this.pending) { avatar.setProfile(this.pending); this.pending = undefined }
    const still = this.reducedMotion.matches
    this.yaw = still ? this.goal : T.MathUtils.damp(this.yaw, this.goal, 13, delta)
    avatar.animate(still ? 1 : time, still ? 0 : delta, 'idle', 0, this.yaw)
    this.renderer!.render(this.scene!, this.camera!)
    this.raf = requestAnimationFrame(this.render)
  }

  private fill(style: Appearance) {
    for (const [key, value] of Object.entries(style)) {
      const control = this.form.elements.namedItem(key) as HTMLInputElement | RadioNodeList
      control.value = value
    }
    this.updatePreview()
  }

  private updatePreview() {
    const fields = Object.fromEntries(new FormData(this.form))
    const fixed = fields.body !== 'femme'
    for (const element of this.form.querySelectorAll<HTMLElement>('.wardrobe-tabs, [data-custom], [data-random], [data-source]')) element.hidden = fixed
    this.form.querySelector<HTMLElement>('[data-schoolboy]')!.hidden = fields.body !== 'masc'
    this.form.querySelector<HTMLElement>('[data-campus-character]')!.hidden = !fixed || fields.body === 'masc'
    if (fixed) this.categories[0].click()
    this.shirtPalette.hidden = fields.top === 'fpt' || fields.top === 'sport' || fields.top === 'fptJacket'
    this.onePiecePalette.hidden = fields.onePiece === 'none'
    for (const button of this.swatches) button.setAttribute('aria-pressed', String(button.dataset.hex === fields[button.dataset.color!]))
    this.pending = { ...fields, name: this.name.value } as Profile
  }

  private randomize() {
    const sample = <V>(values: V[]) => values[Math.floor(Math.random() * values.length)]
    const random = Object.fromEntries(Object.entries(choices).map(([key, values]) => [key, sample(Object.keys(values))])) as AvatarChoices
    const colors = Object.fromEntries(Object.entries(colorFields).map(([key, values]) => [key, sample(values)])) as Pick<Appearance, keyof typeof colorFields>
    random.onePiece = Math.random() < .66 ? 'none' : random.onePiece
    this.fill({ ...random, ...colors, body: 'femme' })
  }
}
