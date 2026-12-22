// Azimuth: clockwise from north (world −Z). A reference landmark is [id, face, horizontal fraction].
// An outdoor eye is either given in world metres, on the registered topview, or projected from XML GPS.
const byGps = (height, target) => ({ height, target })
const top = (u, v, height, target) => ({ uv: [u, v], height, target })
const world = (x, z, height, target) => ({ xz: [x, z], height, target })
const surveyed = (x, y, z, target) => ({ xz: [x, z], y, target })

export const outside = {
  pano24: byGps(132, ['alpha', 'right', .61]),
  pano27: byGps(76, ['delta', 'front', .67]),
  pano28: top(512, 512, 292.5, -73.478),
  pano30: world(201.8, 71.9, 1.65, ['thinker', 'left', .29]),
  pano15: byGps(45, ['delta', 'front', .65]),
  pano16: world(25.6, 29.2, 1.67, ['alpha', 'front', .55]),
  // Alpha end wall, both ends of the volleyball sideline and the parking sign in pano98L.
  pano12: world(323.5, 16.25, 1.62, -85.4),
  pano19: byGps(16.8, 109.5),
  pano11: surveyed(176.45, .97, 4.88, -1),
  pano18: top(510, 673.1, 1.55, ['monkeys', 'left', .53]),
  pano31: top(498, 657, 1.56, ['frogs', 'left', .31]),
  pano29: top(551, 478, 1.62, ['self', 'front', .43]),
  // Six-face registrations in reference/layout.md, using shoreline and architecture controls.
  pano22: surveyed(-81, 10.30, 9.52, -33),
  pano14: surveyed(-17.98, 1.64, -8.96, 24.87),
  pano13: surveyed(-68.31, 1.64, 102.65, 112.36),
  pano21: surveyed(-30.27, 7.92, 127.56, -130.64),
  pano23: top(324, 211, 1.58, -36.6),
  pano50: byGps(38, ['alpha', 'right', .26]),
  pano56: byGps(10.5, ['beta', 'right', .22]),
  pano66: byGps(13, ['delta', 'right', .28]),
  pano73: byGps(14, ['epsilon', 'right', .31]),
  pano78: byGps(12, ['gamma', 'right', .31]),
  pano81: world(121.33, 83.95, 1.62, 11.99),
  pano88: world(-24.34, 43.36, 1.63, 126.12),
  pano108: world(157.047, 127.614, 64.138, 194.710),
  pano110: byGps(53, ['epsilon', 'front', .10]),
  pano111: world(-139, 126.8, 1.58, 91.2),
  pano100: world(188.8, 163.3, 1.60, 92.8),
  pano96: byGps(61.919, -116.23),
  pano94: byGps(17, 146),
  pano98: world(312.201, 46.498, 20.984, 65.169),
  pano97: world(-172.161, -33.067, 14.044, -6.100),
}

// [room x, room z, eye above floor, local azimuth, alternate registered room ID]
// Chosen by visible landmarks, not the gameplay spawn positions. Duplicate views share room assets.
// Căng tin 1/2 are open halls on the outdoor map: their poses are hall-local (see src/world/canteen-halls.ts).
export const inside = {
  pano48: [-2.4, .4, 1.60, 0],
  pano47: [1.6, -.8, 1.50, 160],
  pano34: [1, .75, 1.52, 4],
  pano42: [-.7, .2, 1.36, 50],
  pano33: [-.25, 1.25, 1.61, 0],
  pano46: [-2.2, 2.65, 1.63, -51],
  pano45: [3.2, -1.6, 1.61, 12, 'alpha-bao-tang-phong-truyen-thong'],
  pano38: [2.4, 2.1, 1.56, 0],
  pano37: [.05, -3.15, 1.59, 180],
  pano36: [-.14, -2.7, 1.61, 180],
  pano35: [.12, -1.95, 1.63, 180],
  pano41: [.35, .15, 1.62, -12],
  pano49: [-5.13, .08, 1.62, 0],
  pano43: [-1.05, .32, 1.63, 4],
  pano40: [.02, -3.62, 1.60, 180],
  pano54: [.65, 15.4, 1.60, 0],
  pano55: [0, 5.4, 1.65, 180],
  pano53: [.12, -2.43, 1.63, 180],
  pano52: [0, 1.65, 1.58, 0],
  pano62: [0, 2.4, 1.64, 0],
  pano63: [-.74, -2.5, 1.57, 0],
  pano64: [-3.3, -10.35, 1.58, 120, 'delta-thu-vien'],
  pano65: [-14.7, 3.4, 1.62, 0, 'delta-thu-vien'],
  pano59: [.13, .93, 1.60, 0],
  pano67: [2.3, -.68, 1.52, 180],
  pano61: [0, 1.95, 1.62, 180],
  pano60: [.1, -1.86, 1.61, 180],
  pano72: [6.17, .25, 1.62, 0],
  pano71: [.13, 2.68, 1.59, 0],
  pano70: [.25, .08, 1.61, 0],
  pano77: [-1.1, -.75, 1.65, -4],
  pano75: [-2.8, -8.7, 1.61, 0],
  pano229: [-1.25, 9.2, 1.63, 0, 'gamma-hoi-truong'],
  pano92: [.85, .25, 1.49, -85],
  // Căng tin 1, registered in docs/fix-review-opus.md (CANTEEN4): plan (10.30, 4.66) facing -35.5° and
  // plan (-16.52, -12.98) facing 57.0°, least-squares on well corners, shop signs, columns and the lake
  // posts (RMS 0.73° and 1.49°). The XML spot 82→91 (ath 34.24°) lands on the AnViet sign centre.
  pano82: [3.34, 9.80, 1.45, 54.5],
  pano91: [4.8, 3.64, 1.57, 15],
  pano85: [-1.55, 1.7, 1.54, 0],
  pano86: [20.98, -17.02, 1.45, 147.0, 'can-tin-1'],
  pano89: [-.32, 2.76, 1.59, -18, 'dich-vu-phong-y-te'],
  pano90: [1.81, -4.27, 1.53, 155, 'dich-vu-phong-y-te'],
  pano87: [3.26, .4, 1.60, 15],
  // Blue aisle facing the south-east gable counters. The rows converge at u=614/1024.
  // Tour carts on 84B/110L and bamboo on 84L. World azimuth 131.1 degrees.
  pano84: [-12.2, -6.32, 1.51, -11.3],
  pano112: [.03, .02, 1.28, 0, 'dom-a-phong-4-giuong'],
  pano113: [.17, 2.49, 1.56, 90, 'dom-e-phong-6-giuong'],
  pano104: [0, .15, 1.63, 0],
  pano103: [.64, 1.25, 1.59, 0],
  pano102: [-4.2, 3.3, 1.59, -110],
}
