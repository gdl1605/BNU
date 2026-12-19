// The only public locator is the six-digit code. PeerJS negotiates the data
// channels. Moves and snapshots travel directly between the host and each guest.
export function clean(name) {
  return (
    String(name ?? '')
      .replace(/[^\p{L}\p{N}_·-]/gu, '')
      .slice(0, 9) || '同学'
  )
}
export const normalizeCode = (input) =>
  String(input ?? '')
    .normalize('NFKC')
    .replace(/\s/g, '')
export const isCode = (s) => typeof s === 'string' && /^[0-9]{6}$/.test(s)
export function newCode(random = crypto) {
  const n = new Uint32Array(1)
  do {
    random.getRandomValues(n)
  } while (n[0] >= 4294000000)
  return String(n[0] % 1000000).padStart(6, '0')
}
export const roomId = (code) => 'bnu-campus-dice-' + code
export const roomErrors = {
  unavailable: '没有找到房间，请核对房间码并确认房主仍在大厅。',
  full: '房间已满，最多 4 人。请换一个房间码。',
  started: '这局已经开始，请等待房主重新建房。',
  version: '游戏版本不同，请双方刷新后重试。',
  timeout: '连接超时，请检查网络或换个网络重试。',
  offline: '暂时无法连接房间服务，请检查网络后重试。',
  closed: '房主已离开或连接已断开。',
  unsupported: '当前浏览器不支持联机，请使用新版 Chrome、Edge 或 Safari。',
  invalid: '房间数据无效，请双方刷新后重试。',
}
export class Room {
  constructor(receive, status, signal) {
    this.links = new Set()
    this.receive = receive
    this.status = status
    this.signal = signal
    this.closed = false
    this.online = false
    this.ready = false
  }
  async open(code = '', PeerClass = null) {
    this.host = !code
    if (code && !isCode(code)) throw Error('请输入 6 位数字房间码')
    if (!PeerClass) {
      if (!window.RTCPeerConnection) throw Error(roomErrors.unsupported)
      await import('./vendor/peerjs.min.js')
      PeerClass = window.Peer
    }
    if (this.closed) return
    const id = this.host ? '' : 'bnucd-player-' + crypto.getRandomValues(new Uint32Array(4)).join('-')
    return new Promise((resolve, reject) => {
      const fail = (reason) => {
        clearTimeout(this.timer)
        reject(Error(roomErrors[reason] || roomErrors.offline))
      }
      this.cancel = () => {
        clearTimeout(this.timer)
        resolve()
      }
      this.timer = setTimeout(() => fail('timeout'), 15000)
      const register = (attempt) => {
        if (this.closed) return
        this.code = this.host ? newCode() : code
        const peer = new PeerClass(this.host ? roomId(this.code) : id, {
          secure: true,
          debug: 0,
          config: {
            iceServers: [{ urls: ['stun:stun.miwifi.com:3478', 'stun:stun.l.google.com:19302'] }],
          },
        })
        this.peer = peer
        const active = () => this.peer === peer && !this.closed
        this.reconnect = () => {
          clearTimeout(this.retry)
          if (!active() || !this.host || !this.ready) return
          this.retry = setTimeout(() => {
            if (!active() || !peer.disconnected || peer.destroyed) return
            try {
              peer.reconnect()
            } catch {
              this.reconnect()
            }
          }, 2500)
        }
        peer.on('connection', (conn) => {
          if (!active() || !this.host || this.links.size >= 10) {
            conn.close()
            return
          }
          this.bind(conn)
        })
        peer.on('open', () => {
          if (!active()) return
          clearTimeout(this.retry)
          this.online = true
          if (this.host) {
            const wasReady = this.ready
            this.ready = true
            clearTimeout(this.timer)
            resolve()
            if (wasReady) this.signal?.(true)
          } else if (!this.ready) {
            const conn = peer.connect(roomId(code), { reliable: true, serialization: 'json' })
            if (!conn) return fail('offline')
            this.bind(conn, resolve)
          }
        })
        peer.on('error', (err) => {
          if (!active()) return
          if (!this.ready && this.host && err.type === 'unavailable-id' && attempt < 5) {
            this.peer = null
            peer.destroy()
            register(attempt + 1)
            return
          }
          if (!this.ready) return fail(err.type === 'peer-unavailable' ? 'unavailable' : 'offline')
          if (peer.disconnected) this.reconnect()
        })
        peer.on('disconnected', () => {
          if (!active() || !this.ready) return
          this.online = false
          this.signal?.(false)
          this.reconnect()
        })
      }
      register(0)
    })
  }
  bind(conn, resolve) {
    const link = { conn }
    this.links.add(link)
    link.timer = setTimeout(() => this.close(link, 'timeout'), 14000)
    conn.on('open', () => {
      if (!this.links.has(link)) return
      if (!this.host) {
        this.ready = true
        clearTimeout(this.timer)
        resolve?.()
      }
      this.status(link, true)
    })
    conn.on('data', (msg) => {
      if (!this.links.has(link) || link.rejected) return
      if (!msg || typeof msg !== 'object' || Array.isArray(msg) || typeof msg.type !== 'string') {
        this.close(link, 'invalid')
        return
      }
      if (msg.type === 'leave') {
        this.close(link, 'closed')
        return
      }
      if (!this.host && msg.type === 'reject') {
        this.close(link, Object.hasOwn(roomErrors, msg.reason) ? msg.reason : 'invalid')
        return
      }
      if (msg.type === (this.host ? 'hello' : 'state')) clearTimeout(link.timer)
      this.receive(link, msg)
    })
    conn.on('close', () => this.close(link, this.ready ? 'closed' : 'unavailable'))
    conn.on('error', () => this.close(link, this.ready ? 'closed' : 'timeout'))
  }
  reject(link, reason) {
    link.rejected = true
    this.send({ type: 'reject', reason }, link)
    clearTimeout(link.timer)
    link.timer = setTimeout(() => this.close(link), 700)
  }
  send(msg, only) {
    for (const l of this.links) {
      if (only && only !== l) continue
      if (!l.conn.open) continue
      try {
        l.conn.send(msg)
      } catch {
        this.close(l, 'closed')
      }
    }
  }
  close(link, reason = 'closed') {
    if (!this.links.delete(link)) return
    clearTimeout(link.timer)
    link.conn.close()
    if (!this.closed) this.status(link, false, reason)
  }
  destroy() {
    if (this.closed) return
    this.closed = true
    this.cancel?.()
    clearTimeout(this.retry)
    this.send({ type: 'leave' })
    for (const link of this.links) this.close(link)
    this.peer?.destroy()
  }
}
