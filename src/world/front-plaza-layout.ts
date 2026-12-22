import type { Footprint, Point, Ring } from './campus-layout.ts'

// Trace of pano28's 4608 px down face, in the registered 1024 px frame.
// The last curb corners use pano24/pano50, where that end of the square is visible.
export function surveyedFrontPlaza(project: (point: Point) => Point, atAlpha: (u: number, v: number) => Point) {
  const ring = (points: Ring) => points.map(project)
  const [ax, az] = project([490, 934]), [bx, bz] = project([562, 980])
  const turn = Math.atan2(az - bz, bx - ax)
  const site = (uv: Point, size: Point, yaw = turn): Footprint => ({ at: project(uv), size, turn: yaw })
  const outline = ring([[490, 935], [493, 934], [561, 978], [563, 981], [527, 1033], [524, 1035], [521, 1035], [460, 995], [457.8, 992.3], [458.3, 989]])
  const lettering = site([526.2, 958], [37.6, 3.5])
  const marker = site([509.6, 1005.1], [4.15, 4.45], turn + .26)
  const gatePosts = [site([477.9, 929.3], [.76, .74]), site([493, 939.1], [.76, .74]), site([565.4, 981], [.76, .74]), site([578.5, 989.5], [.76, .74])]
  const collapsible = [site([492.0, 938.45], [1.13, .65]), site([566.7, 981.85], [1.13, .65])]
  const security = site([582.2, 991], [2.85, 2.45])
  const shelter = site([463.1, 949.4], [11.7, 3.75], turn + Math.PI / 2)
  const pole = site([514.55, 1003.8], [.42, .42])
  const palms = ring([[499, 942.9], [510, 949.9], [521.1, 956.9], [532.3, 964], [543.7, 971.2], [554.7, 978.3]])
  const planters = [-7.25, -3.9, -.5, 2.9, 6.25].map(u => [u, 12.9] as Point)
  const apron = ring([[449, 981], [455, 970], [471, 941], [465, 928], [484, 918], [504, 920], [521, 930], [548, 942], [572, 949], [594, 955], [589, 976], [584, 994], [561, 1019], [532, 1046], [520, 1040], [525, 1031], [558, 979], [492, 938], [462, 990]])
  // Pano48/back: the gray forecourt meets the raised tile slab beneath the planter row.
  // Trace the exposed edges, then let the Alpha footprint clip the building-side edge.
  const frontage = [
    ...ring([[480, 928], [501, 929], [536, 942]]),
    atAlpha(-13, 18), atAlpha(-13, 9.4), atAlpha(12, 9.4),
    ...ring([[583, 962], [576, 970], [571, 985], [555, 981], [526, 961], [500, 945], [486, 940]]),
  ]
  const frontageRise = .045
  const lamps = ring([[482.1, 931.4], [502.8, 942], [527.6, 958.4], [548.7, 971.5], [582.5, 1003], [573.4, 1016], [453.7, 969.4]])
  const arrival = project([473, 978.5])
  return { outline, turn, lettering, marker, gatePosts, collapsible, security, shelter, pole, palms, planters, apron, frontage, frontageRise, lamps, arrival,
    // The outside curb rather than the rough OSM property line bounds the pedestrian surface.
    gateApron: ring([[450, 979], [459, 966], [476, 980], [460, 995]]),
  }
}
