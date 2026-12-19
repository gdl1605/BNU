import { MeshoptDecoder } from 'meshoptimizer/decoder'

export function parseGLB(buffer) {
  const u = new DataView(buffer)
  if (
    buffer.byteLength < 28 ||
    u.getUint32(0, true) !== 0x46546c67 ||
    u.getUint32(4, true) !== 2 ||
    u.getUint32(8, true) !== buffer.byteLength
  )
    throw Error('无效的校园模型')
  const size = u.getUint32(12, true),
    base = size + 28
  if (
    base > buffer.byteLength ||
    u.getUint32(16, true) !== 0x4e4f534a ||
    u.getUint32(base - 4, true) !== 0x004e4942 ||
    base + u.getUint32(base - 8, true) !== buffer.byteLength
  )
    throw Error('校园资源不完整')
  const data = JSON.parse(new TextDecoder().decode(new Uint8Array(buffer, 20, size)))
  return { data, base }
}

// Rebuild the game's packed geometry, including tree detail levels and perches.
export async function decode(buffer) {
  const { data, base } = parseGLB(buffer)
  const blocks = []
  const groups = data.meshes.map(({ name, primitives: [{ attributes: a, indices }], extras }) => {
    const position = data.accessors[a.POSITION],
      index = data.accessors[indices]
    const trs = data.accessors[extras.transforms]
    blocks.push(position.bufferView, data.accessors[a._NORMAL_TEX].bufferView, index.bufferView)
    if (trs) blocks.push(trs.bufferView)
    if (a.TEXCOORD_0 != null) blocks.push(data.accessors[a.TEXCOORD_0].bufferView)
    return [
      name,
      position.count,
      index.count,
      trs ? 16 * trs.count : 0,
      a.TEXCOORD_0 != null,
      extras.ends,
      extras.level,
      extras.grips,
      index.componentType === 5123,
    ]
  })
  const json = new TextEncoder().encode(JSON.stringify(groups))
  const length = (json.length + 3) & ~3
  // Standard GPU instancing attributes follow the packed game data in instanced models.
  const output = new Uint8Array(length + 4 + (data.extras?.packedBytes ?? data.buffers[1].byteLength))
  new DataView(output.buffer).setUint32(0, length, true)
  output.fill(32, 4, length + 4)
  output.set(json, 4)
  await MeshoptDecoder.ready
  for (const id of blocks) {
    const view = data.bufferViews[id]
    const { byteOffset, byteLength, byteStride, count, mode } = view.extensions.EXT_meshopt_compression
    const source = new Uint8Array(buffer, base + byteOffset, byteLength)
    const target = output.subarray(
      length + 4 + view.byteOffset,
      length + 4 + view.byteOffset + view.byteLength,
    )
    MeshoptDecoder.decodeGltfBuffer(target, count, byteStride, source, mode)
  }
  return output.buffer
}
