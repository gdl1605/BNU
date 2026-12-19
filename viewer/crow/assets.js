import { ImageLoader } from 'three'
import { decode, parseGLB } from './decode.js'
import embedded from './textures.json' with { type: 'json' }

// Only the manifest has a stable URL. Model and material URLs carry content hashes.
async function bytes(layer) {
  if (!layer) throw Error('缺少校园资源')
  const response = await fetch(layer.url)
  if (!response.ok) throw Error(layer.id + ' ' + response.status)
  const buffer = await response.arrayBuffer()
  if (buffer.byteLength !== layer.bytes) throw Error(layer.name + ' 资源不完整')
  return buffer
}

// A material library is a glTF document with embedded images and, for the
// shared library, a Radiance environment buffer view in its extras.
export function library(buffer) {
  const { data, base } = parseGLB(buffer)
  const images = new Map()
  function add({ bufferView, mimeType }) {
    const { name, byteOffset, byteLength } = data.bufferViews[bufferView]
    const slice = new Uint8Array(buffer, base + byteOffset, byteLength)
    images.set(name, new Blob([slice], { type: mimeType }))
  }
  data.images.forEach(add)
  if (data.extras?.environment) add(data.extras.environment)
  return images
}

export async function campusAssets() {
  const response = await fetch(document.querySelector('meta[name="campus"]').content, { cache: 'no-cache' })
  if (!response.ok) throw Error('场景清单加载失败 ' + response.status)
  const scene = await response.json()
  if (scene.project !== 'crow') throw Error('校园项目不匹配')
  const groups = [],
    files = new Map(),
    maps = new Map(),
    requests = new Map()
  for (const layer of scene.modules) {
    if (!layer.id.startsWith('v2/crow-')) continue
    if (layer.library) {
      for (const file of layer.library) maps.set(file, layer)
      continue
    }
    const key = layer.id.slice('v2/crow-'.length)
    files.set(key, layer)
    groups.push({ ...layer, id: 'v2/' + key, name: layer.name.replace(/^乌鸦 · /, '') })
  }
  const images = new ImageLoader()
  async function blob(file) {
    const layer = maps.get(file)
    if (!layer) throw Error('缺少材质 ' + file)
    // Reflection stations stream independently. The live environment
    // cache controls residency, so don't pin all 12 compressed libraries.
    if (file.startsWith('reflection-')) return library(await bytes(layer)).get(file)
    // Texture names select 1K or 2K. Never download the other set until requested.
    if (!requests.has(layer)) {
      requests.set(
        layer,
        bytes(layer)
          .then(library)
          .catch((err) => {
            requests.delete(layer)
            throw err
          }),
      )
    }
    const map = await requests.get(layer)
    return map.get(file)
  }
  async function load(file, loader) {
    if (Object.hasOwn(embedded, file)) return loader.loadAsync(embedded[file])
    const url = URL.createObjectURL(await blob(file))
    try {
      return await loader.loadAsync(url)
    } finally {
      URL.revokeObjectURL(url)
    }
  }
  return {
    groups,
    blob,
    texture: (file) => load(file, images),
    sky: (loader) => load('jingshi-sky.hdr', loader),
    model: (id) => bytes(files.get(id)).then(decode),
  }
}
