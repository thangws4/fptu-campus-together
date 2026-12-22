import type { Footprint, Point } from '../campus-layout'

export const academicLightBoxes = [
  { at: [20.86, -101.42], size: [4.65, 3.68], turn: .845 },
  { at: [17.13, -104.91], size: [4.22, 3.45], turn: .845 },
] as const satisfies readonly Footprint[]

export const atmPlanter = { at: [-2.82, -2.32], size: [1.32, 1.22] } as const satisfies { at: Point; size: Point }

// Pano98L sees the green fascia from the courts. Pano12 faces that same
// elevation, with Alpha to the left and the volleyball net behind the eye.
export const ticketGate = { at: [320.22, 5.27], size: [20, 6], turn: 37.6 * Math.PI / 180 } as const satisfies Footprint
// Gate-local outlines, in metres. Keep the covered motorcycle rows behind the lanes.
export const parkingShelter = [[-1.2, -25], [9.9, -25], [9.9, -8], [-1.2, -8]] as const
export const gateApproach = [[-16, -10], [-10, -19], [10.25, -19], [10.25, -3.15],
  [11.65, 0], [11.65, 17], [-10.25, 17], [-12.5, 12], [-10.25, 6.5], [-16, 1]] as const
export const ticketGateFence = { at: [11.52, 5.9], size: [.13, 11.7] } as const satisfies { at: Point; size: Point }
export const ticketGatePalms = [[-11.7, 2, 7.2], [-13.7, 2.8, 8.25]] as const

// The end screens stop short of the two walk-in openings between courts.
// Derive both collision and visible mesh from the same surveyed court edges.
export function courtScreens(courts: readonly { id: string; outline: readonly Point[] }[]) {
  const screens: Footprint[] = []
  function span([x, z]: Point, [u, v]: Point, start: number, end: number) {
    const dx = u - x, dz = v - z, length = Math.hypot(dx, dz)
    const t = .5 + (start - end) / (2 * length)
    screens.push({ at: [x + dx * t, z + dz * t], size: [length - start - end, .09], turn: -Math.atan2(dz, dx) })
  }
  for (const { id, outline } of courts) {
    if (id === 'volley') {
      span(outline[1], outline[2], 0, 0)
      span(outline[2], outline[3], 0, 1.1)
    } else if (id === 'basket-2') span(outline[2], outline[3], 1.1, 1.1)
    else if (id === 'basket-1') span(outline[3], outline[0], 0, 1.1)
  }
  return screens
}
