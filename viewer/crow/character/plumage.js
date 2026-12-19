import { Color } from 'three'

// Crown, breast, wing coverts and tail. The darker leading edges, individual
// barbs and translucent tips still come from the original vane maps and mesh.
const palettes = new Map(
  [
    ['indigo', [0x405c9d, 0x293a70, 0x344e87, 0x212945]],
    ['silver', [0xd5d8dc, 0xbfc7cc, 0x9aa9b9, 0x697b91]],
    ['jade', [0x25847e, 0x174e52, 0x1d6668, 0x1b3944]],
    ['auburn', [0x8e4930, 0xa9643f, 0x743825, 0x42272a]],
    ['violet', [0x75558e, 0x493461, 0x544582, 0x32254b]],
  ].map(([id, hex]) => [id, hex.map((value) => new Color(value))]),
)

// The maps are dark blue-black in sRGB. Divide out the midtone in *linear*
// space so that e.g. warm chestnut stays warm without replacing any textures.
const vaneBase = new Color(0x1b2027)
const downBase = new Color(0x181a1f)
const bindings = new WeakMap()

function bind(rig) {
  const regions = []
  const materials = new Map()
  const vane = rig.wings[0].o.material
  function add(mesh, region, base) {
    const source = mesh.material
    // Both wings share their material, but a wing and a cheek can now differ.
    const key = region + ':' + source.id
    if (!materials.has(key)) {
      const material = source.clone()
      materials.set(key, material)
      regions.push({ region, source, material, base })
    }
    mesh.material = materials.get(key)
  }
  // Limit binding to the anatomical meshes. Held objects and costumes are
  // attached to their own joints and must never be tinted along with the bird.
  for (const [region, bone] of [rig.head, rig.body].entries()) {
    for (const mesh of bone.children) {
      if (!mesh.isMesh) continue
      if (mesh.material === vane) add(mesh, region, vaneBase)
      else if (mesh.name === '绒羽') add(mesh, region, null)
      else if (mesh.name === '胸腹轮廓' || mesh.name === '圆顶与颊部') add(mesh, region, downBase)
    }
  }
  for (const wing of rig.wings) add(wing.o, 2, vaneBase)
  for (const mesh of rig.fan.children) if (mesh.material === vane) add(mesh, 3, vaneBase)
  const state = { regions, id: 'ink' }
  bindings.set(rig, state)
  return state
}

export function plumage(rig, id) {
  if (!palettes.has(id)) id = 'ink'
  let state = bindings.get(rig)
  if (!state && id === 'ink') return
  state ??= bind(rig)
  if (state.id === id) return
  const colors = palettes.get(id)
  for (const { region, source, material, base } of state.regions) {
    const color = material.color
    if (!colors) {
      color.copy(source.color)
      if (source.sheenColor) material.sheenColor.copy(source.sheenColor)
      continue
    }
    const pigment = colors[region]
    if (base) color.setRGB(pigment.r / base.r, pigment.g / base.g, pigment.b / base.b)
    else color.copy(pigment).multiplyScalar(0.88)
    if (source.sheenColor) material.sheenColor.copy(source.sheenColor).lerp(colors[0], 0.5)
  }
  state.id = id
}
