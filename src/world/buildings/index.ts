import type { Scene, Vector3 } from 'three'
import { buildings, world } from '../campus-layout'
import { academicBuilding } from './academic'
import { alphaBuilding } from './alpha'
import { canteenBuilding } from './canteen'
import { domCafeBuilding } from './dom-cafe'
import { dormBuilding } from './dorm'
import { BuildingMesh, rect } from './kit'
import { martialBuilding } from './martial'
import { atmBuilding, clinicBuilding, guardBuilding, parkingBuilding, pavilionBuilding } from './utility'
import { academicLightBoxes } from './site-fixtures'
import { ticketGateBuilding } from './ticket-gate'

const styles = {
  alpha: alphaBuilding,
  beta: academicBuilding,
  academic: academicBuilding,
  dorm: dormBuilding,
  service: canteenBuilding,
  cafe: domCafeBuilding,
  martial: martialBuilding,
  guard: guardBuilding,
  parking: parkingBuilding,
  pavilion: pavilionBuilding,
  clinic: clinicBuilding,
  atm: atmBuilding,
} as const

export function buildBuildings(scene: Scene) {
  const levels = buildings.map(spec => {
    const mesh = new BuildingMesh(spec)
    styles[spec.style](mesh)
    return mesh.finish(scene, spec.style === 'alpha' ? 83 : 65)
  })
  for (const box of academicLightBoxes) {
    const [w, d] = box.size
    const outline = rect(0, 0, w, d).map(([u, v]) => world(u, v, box))
    const roof = new BuildingMesh({ ...box, outline, id: 'academic-light-box', label: 'Giếng sáng', style: 'academic', floors: 0, roof: 0xf5f4f2, trim: 0x527686 })
    roof.surface(roof.plan, 0, .71, 0xf5f4f2)
    roof.box(0, .95, 0, box.size[0] - .42, .46, box.size[1] - .45, roof.spec.trim)
    roof.surface(roof.plan, 1.18, .15, roof.spec.roof)
    levels.push(roof.finish(scene, 65))
  }
  levels.push(ticketGateBuilding().finish(scene, 54))
  return (camera: Vector3, aerial: boolean) => {
    for (const update of levels) update(camera, aerial)
  }
}
