type AvatarModel = {
  label: string
  file: `avatar-${string}.glb`
  mesh: string
  sole: 'wardrobe' | 'mint' | 'robot' | 'skeleton'
  fallback: number
}

export const avatarModels = {
  masc: { label: 'Nam', file: 'avatar-schoolboy.glb', mesh: 'Schoolboy', sole: 'mint', fallback: 0x75717a },
  femme: { label: 'Nữ', file: 'avatar-campus.glb', mesh: 'Skin', sole: 'wardrobe', fallback: 0x75717a },
  robot: { label: 'Robot', file: 'avatar-robot.glb', mesh: 'Robot', sole: 'robot', fallback: 0xe1ded6 },
  skeleton: { label: 'Xương cung thủ', file: 'avatar-skeleton.glb', mesh: 'SkeletonArcher', sole: 'skeleton', fallback: 0x67615d },
} as const satisfies Record<string, AvatarModel>

export const body = Object.fromEntries(Object.entries(avatarModels).map(([id, model]) => [id, model.label])) as {
  readonly [K in keyof typeof avatarModels]: (typeof avatarModels)[K]['label']
}
export const hairStyle = {
  short: 'Ngắn rẽ ngôi', korean: 'Mái Hàn Quốc', spiky: 'Tóc dựng', undercut: 'Undercut', shortCurls: 'Xoăn ngắn', buzz: 'Đầu đinh',
  wolf: 'Wolf cut ngang vai', middle: 'Mái bổ luống giữa',
  long: 'Dài gợn', pony: 'Đuôi ngựa', bun: 'Búi tóc', curls: 'Xoăn xù', fringe: 'Mái bằng', bob: 'Bob cặp tóc', puffs: 'Hai búi',
} as const
export const skin = { source: '#ead7cf', peach: '#f4bb98', fair: '#f9d1b4', honey: '#d99a6d', tan: '#b07550', cocoa: '#82503c' } as const
export const eyes = { source: '#85a264', espresso: '#594032', amber: '#af7540', jade: '#507a61', ocean: '#4b7c9e', violet: '#816b9f' } as const

export const choices = {
  body, hairStyle, skin, eyes,
  top: { casual: 'Áo túi ngực', fpt: 'Đồng phục FPT', polo: 'Áo polo', shirtTie: 'Sơ mi cà vạt', fptJacket: 'Áo khoác FPT', hoodie: 'Hoodie', bear: 'Sweater gấu', formal: 'Sơ mi có cổ', bomber: 'Bomber', cardigan: 'Cardigan', turtleneck: 'Áo len cổ lọ', stripes: 'Áo thun kẻ', sport: 'Áo thể thao FPT' },
  onePiece: { none: 'Không mặc đồ liền', babydoll: 'Babydoll cổ sen', pinafore: 'Váy yếm', pajamas: 'Pyjama kẻ sọc', aodai: 'Áo dài' },
  bottom: { jeans: 'Jean', ripped: 'Quần trắng rách gối', shorts: 'Quần short', pleated: 'Váy xếp ly', joggers: 'Jogger', overalls: 'Quần yếm', slacks: 'Quần tây', chinos: 'Quần kaki' },
  shoes: { sneakers: 'Sneaker', campusSneakers: 'Sneaker cổ thấp', slippers: 'Dép bông thú', boots: 'Bốt', flats: 'Giày búp bê', sandals: 'Sandal', loafers: 'Giày da', trainers: 'Giày thể thao' },
  hat: { none: 'Không mũ', beanie: 'Mũ len', bucket: 'Mũ vành rộng', beret: 'Mũ beret', cap: 'Mũ lưỡi trai', ears: 'Băng đô tai thỏ', bow: 'Kẹp nơ' },
  glasses: { none: 'Không kính', round: 'Kính tròn gọng đen', sun: 'Kính râm', heart: 'Kính tim' },
  accessory: { none: 'Không phụ kiện', bearBag: 'Túi gấu đeo chéo', backpack: 'Balo', mask: 'Khẩu trang', heart: 'Tim dán má', headphones: 'Tai nghe', scarf: 'Khăn quàng', badge: 'Thẻ sinh viên', student: 'Balo + Thẻ' },
} as const

export type AvatarChoices = { -readonly [K in keyof typeof choices]: keyof (typeof choices)[K] }
const defaultColors = { onePieceColor: '#efba6c', shoesColor: '#628f91', hatColor: '#819daa', glassesColor: '#302833', accessoryColor: '#527a78' } as const
type WardrobeColors = { -readonly [K in keyof typeof defaultColors]: string }
export type Profile = { name: string; hair: string; shirt: string; pants: string } & Partial<AvatarChoices & WardrobeColors>
export type Appearance = Required<Omit<Profile, 'name'>>

export const sourceOutfit = {
  body: 'femme', hairStyle: 'long', hair: '#d8b476', skin: 'source', eyes: 'source',
  top: 'formal', shirt: '#8b8b8b', bottom: 'pleated', pants: '#343942',
  shoes: 'boots', shoesColor: '#26252d',
} as const satisfies Omit<Profile, 'name'>

const defaultChoices: AvatarChoices = { body: 'femme', hairStyle: 'short', skin: 'peach', eyes: 'espresso', top: 'casual', onePiece: 'none', bottom: 'jeans', shoes: 'sneakers', hat: 'none', glasses: 'none', accessory: 'none' }
const keys = Object.keys(choices) as Array<keyof AvatarChoices>
const colorKeys = Object.keys(defaultColors) as Array<keyof WardrobeColors>
const hex = /^#[0-9a-f]{6}$/i
const retiredBodies = new Set(['goku', 'krillin', 'luffy', 'naruto', 'lion', 'zen', 'gull', 'lynx'])
const legacyShoes: Partial<Record<AvatarChoices['shoes'], string>> = { loafers: '#59525f', boots: '#765c46', trainers: '#e37b48' }
const legacyOutfits: Record<string, Pick<AvatarChoices, 'top' | 'onePiece' | 'bottom'>> = {
  casual: { top: 'casual', bottom: 'jeans', onePiece: 'none' },
  fpt: { top: 'fpt', bottom: 'jeans', onePiece: 'none' },
  sport: { top: 'sport', bottom: 'shorts', onePiece: 'none' },
  hoodie: { top: 'hoodie', bottom: 'joggers', onePiece: 'none' },
  formal: { top: 'formal', bottom: 'slacks', onePiece: 'none' },
  dress: { top: 'casual', bottom: 'pleated', onePiece: 'babydoll' },
  aodai: { top: 'casual', bottom: 'jeans', onePiece: 'aodai' },
}

function isChoice<K extends keyof AvatarChoices>(key: K, value: unknown): value is AvatarChoices[K] {
  return typeof value === 'string' && Object.hasOwn(choices[key], value)
}

export function appearanceOf({ name: _, ...profile }: Profile): Appearance {
  const appearance = { ...defaultChoices, ...defaultColors, ...profile }
  // Remote peers can still arrive from a server running the previous schema.
  if (retiredBodies.has(appearance.body)) appearance.body = 'masc'
  return appearance
}

/** Parse and migrate at both trust boundaries; only current slots leave this function. */
export function readProfile(input: unknown): (Appearance & { name: string }) | undefined {
  if (typeof input !== 'object' || !input) return
  const value = input as Record<string, unknown>
  const { name, hair, shirt, pants, outfit, accessory } = value
  if (typeof name !== 'string' || typeof hair !== 'string' || !hex.test(hair) ||
      typeof shirt !== 'string' || !hex.test(shirt) || typeof pants !== 'string' || !hex.test(pants)) return
  const clean = Array.from(name.normalize('NFC').replace(/[\p{Cc}\p{Cf}]/gu, '').replace(/\s+/gu, ' ').trim()).slice(0, 23).join('')
  if (!clean || (outfit !== undefined && (typeof outfit !== 'string' || !Object.hasOwn(legacyOutfits, outfit)))) return
  const migrated = typeof outfit === 'string' ? legacyOutfits[outfit] : undefined
  const profile: Appearance & { name: string } = { ...defaultChoices, ...defaultColors, ...migrated, name: clean, hair, shirt, pants }
  if (migrated?.onePiece !== undefined && migrated.onePiece !== 'none') profile.onePieceColor = shirt
  if (outfit === 'sport' && value.bottom === undefined) profile.pants = '#253b5c'
  if (accessory === 'cap') profile.hat = 'cap'
  if (accessory === 'glasses') profile.glasses = 'round'
  for (const key of keys) {
    const raw = value[key]
    const choice = key === 'body' && typeof raw === 'string' && retiredBodies.has(raw) ? 'masc' : raw
    if (choice === undefined || (key === 'accessory' && (choice === 'cap' || choice === 'glasses'))) continue
    if (!isChoice(key, choice)) return
    Object.assign(profile, { [key]: choice })
  }
  profile.shoesColor = legacyShoes[profile.shoes] ?? profile.shoesColor
  for (const key of colorKeys) {
    const color = value[key]
    if (color === undefined) continue
    if (typeof color !== 'string' || !hex.test(color)) return
    profile[key] = color
  }
  return profile
}
