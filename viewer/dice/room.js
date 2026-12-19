// No signalling service: exchange two short-lived WebRTC descriptions.
const encoder = new TextEncoder(),
  decoder = new TextDecoder()
async function convert(bytes, dir) {
  const codec =
    dir === 'pack' ? new CompressionStream('deflate-raw') : new DecompressionStream('deflate-raw')
  const stream = new Blob([bytes]).stream().pipeThrough(codec)
  const reader = stream.getReader(),
    all = []
  while (true) {
    const { done, value } = await reader.read()
    if (done) break
    if (all.length + value.length > 32768) {
      reader.cancel()
      throw Error('邀请内容过长')
    }
    all.push(...value)
  }
  return Uint8Array.from(all)
}
async function pack(info) {
  const raw = await convert(encoder.encode(JSON.stringify(info)), 'pack')
  return btoa(String.fromCharCode(...raw))
    .replaceAll('+', '-')
    .replaceAll('/', '_')
    .replaceAll('=', '')
}
async function unpack(input) {
  const token = input.trim().split('#join=').at(-1)
  if (token.length > 16000 || !/^[\w-]+$/.test(token)) throw Error('请粘贴完整的邀请链接或回执码')
  const bytes = Uint8Array.from(atob(token.replaceAll('-', '+').replaceAll('_', '/')), (c) =>
    c.charCodeAt(0),
  )
  return JSON.parse(decoder.decode(await convert(bytes, 'read')))
}
export function clean(name) {
  return (
    String(name ?? '')
      .replace(/[^\p{L}\p{N}_·-]/gu, '')
      .slice(0, 9) || '同学'
  )
}
export class Room {
  constructor(receive, status) {
    this.links = new Set()
    this.receive = receive
    this.status = status
  }
  connection() {
    if (!window.RTCPeerConnection || !window.CompressionStream)
      throw Error('请用新版 Chrome、Edge 或 Safari 联机')
    const pc = new RTCPeerConnection({
      iceServers: [{ urls: ['stun:stun.miwifi.com:3478', 'stun:stun.l.google.com:19302'] }],
    })
    const link = { pc }
    this.links.add(link)
    const bind = (channel) => {
      link.channel = channel
      channel.onopen = () => {
        if (this.links.has(link)) this.status(link, true)
      }
      channel.onmessage = (e) => {
        if (typeof e.data !== 'string' || e.data.length > 26000) return
        try {
          const message = JSON.parse(e.data)
          if (message.type === 'leave') this.close(link)
          else this.receive(link, message)
        } catch {
          this.close(link)
        }
      }
      channel.onclose = () => this.close(link)
    }
    pc.ondatachannel = (e) => bind(e.channel)
    pc.onconnectionstatechange = () => {
      clearTimeout(link.grace)
      if (pc.connectionState === 'disconnected') {
        link.grace = setTimeout(() => this.close(link), 7000)
      }
      if (['failed', 'closed'].includes(pc.connectionState)) this.close(link)
    }
    return { link, bind }
  }
  async gather(link, desc) {
    const { pc } = link
    await pc.setLocalDescription(desc)
    if (pc.iceGatheringState !== 'complete')
      await new Promise((resolve) => {
        const timer = setTimeout(resolve, 3300)
        pc.onicegatheringstatechange = () => {
          if (pc.iceGatheringState === 'complete') {
            clearTimeout(timer)
            resolve()
          }
        }
      })
    if (!this.links.has(link)) throw Error('已取消连接')
    return pack(pc.localDescription)
  }
  async offer() {
    if (this.pending && this.pending.channel?.readyState !== 'open') this.close(this.pending)
    const { link, bind } = this.connection()
    this.pending = link
    bind(link.pc.createDataChannel('campus-dice'))
    return (
      (location.protocol === 'file:'
        ? 'https://snapulse.cn/bnu/p/campus-dice/'
        : location.origin + location.pathname) +
      '#join=' +
      (await this.gather(link, await link.pc.createOffer()))
    )
  }
  async answer(code) {
    const desc = await unpack(code)
    if (desc.type !== 'offer') throw Error('这里需要房主的邀请链接')
    const { link } = this.connection()
    await link.pc.setRemoteDescription(desc)
    return this.gather(link, await link.pc.createAnswer())
  }
  async accept(code) {
    const desc = await unpack(code)
    if (desc.type !== 'answer' || !this.pending) throw Error('请使用本次邀请对应的回执码')
    await this.pending.pc.setRemoteDescription(desc)
  }
  send(msg, link) {
    for (const l of this.links)
      if ((!link || l === link) && l.channel?.readyState === 'open') l.channel.send(JSON.stringify(msg))
  }
  close(l) {
    if (!this.links.delete(l)) return
    clearTimeout(l.grace)
    l.pc.close()
    this.status(l, false)
  }
  destroy() {
    this.send({ type: 'leave' })
    for (const l of this.links) this.close(l)
  }
}
