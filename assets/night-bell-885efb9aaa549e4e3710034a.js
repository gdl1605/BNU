const {release, movie} = {"release": {"name": "NightBell-Setup-x64.exe", "bytes": 36369578, "sha256": "30899946e71c21132bf6342e46fd10522824f0f6e7a7f2b8f45acc242b2034c0", "chunks": ["assets/night-bell-installer-1fb945b061ef8b543e1a10af.js", "assets/night-bell-installer-9ba1607c41802eed7f20c0bc.js", "assets/night-bell-installer-4e12238b8ff1d77790207c03.js", "assets/night-bell-installer-02d344ec1f7d41310e72afd7.js", "assets/night-bell-installer-6fbc0c79b053f510c3210812.js", "assets/night-bell-installer-997e4ed088dd420965b25c99.js", "assets/night-bell-installer-932ea65007a4745971de34fd.js", "assets/night-bell-installer-026df808bbf9142dcbdceed7.js", "assets/night-bell-installer-e151b88d8b4d6337499538c9.js", "assets/night-bell-installer-31c00ca4da2823ad40337f46.js", "assets/night-bell-installer-ac53b80e6c3a0322b1b8d4ee.js", "assets/night-bell-installer-ea085d43142481d3debd8346.js"]}, "movie": {"name": "gameplay.mp4", "bytes": 12178392, "sha256": "48edc143e2113ae1767c265cf25fe4a92df86d737ba3774dd882ff536518a56f", "chunks": ["assets/night-bell-video-a8ffc4228ac743198458ed20.js", "assets/night-bell-video-47447bc210385de580aec213.js", "assets/night-bell-video-4f0e6c49ced888d91fff49c1.js", "assets/night-bell-video-3a1ae05e02a1911c1455e1b3.js"]}};
const get = document.querySelector('#get')
const label = get.querySelector('strong')
const statusLine = document.querySelector('#status')
const guide = document.querySelector('#guide')
const box = document.querySelector('#lightbox')
const cinema = document.querySelector('#cinema')
const photos = Array.from(document.querySelectorAll('#gallery img'))
let current = 0

function display(index) {
  current = (index + photos.length) % photos.length
  const photo = photos[current]
  box.querySelector('img').src = photo.src
  box.querySelector('img').alt = photo.alt
  box.querySelector('span').textContent = (current + 1) + ' / ' + photos.length + '　' + photo.alt
}
photos.forEach((photo, index) => {
  photo.parentNode.onclick = () => {
    display(index)
    box.showModal()
  }
})
document.querySelector('#help').onclick = () => guide.showModal()
document.querySelector('#prev').onclick = () => display(current - 1)
document.querySelector('#next').onclick = () => display(current + 1)
box.onkeydown = event => {
  if (event.key === 'ArrowLeft') display(current - 1)
  if (event.key === 'ArrowRight') display(current + 1)
}
for (const dialog of [box, guide, cinema]) {
  dialog.querySelector('.close').onclick = () => dialog.close()
  dialog.onclick = event => {
    if (event.target !== dialog) return
    const r = dialog.getBoundingClientRect()
    if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) dialog.close()
  }
}

async function readPart(url, signal) {
  const timeout = AbortSignal.timeout(120000)
  const response = await fetch(url, {signal: signal ? AbortSignal.any([signal, timeout]) : timeout})
  if (!response.ok) throw Error('下载中断')
  const data = await response.json()
  if (typeof Uint8Array.fromBase64 === 'function') return Uint8Array.fromBase64(data)
  const binary = atob(data)
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i)
  return bytes
}

async function readResource(file, progress, signal) {
  const bytes = new Uint8Array(file.bytes)
  let offset = 0
  for (const url of file.chunks) {
    const part = await readPart(url, signal)
    bytes.set(part, offset)
    offset += part.length
    progress(Math.floor(offset / file.bytes * 100) + '%')
  }
  const hash = await crypto.subtle.digest('SHA-256', bytes)
  const hex = Array.from(new Uint8Array(hash), b => b.toString(16).padStart(2, '0')).join('')
  if (offset !== bytes.length || hex !== file.sha256) throw Error('校验失败')
  return bytes
}

const player = cinema.querySelector('video')
const chapters = Array.from(cinema.querySelectorAll('[data-start]'))
const buffer = document.querySelector('#buffer')
const notice = buffer.querySelector('span')
const retry = buffer.querySelector('button')
let loading

function markChapter() {
  const selected = chapters.filter(button => Number(button.dataset.start) <= player.currentTime).pop()
  chapters.forEach(button => button.setAttribute('aria-current', button === selected ? 'true' : 'false'))
}
function playFrom(start) {
  player.currentTime = start
  markChapter()
  // A browser may require another tap on its native controls after loading.
  player.play().catch(error => {
    if (error.name === 'NotSupportedError') showMovieError()
  })
}
function showMovieError() {
  buffer.hidden = false
  notice.textContent = '演示未能加载'
  retry.hidden = false
}
async function loadMovie() {
  loading?.abort()
  const controller = new AbortController()
  loading = controller
  retry.hidden = true
  notice.textContent = '正在载入实机画面…'
  buffer.hidden = false
  chapters.forEach(button => { button.disabled = true })
  try {
    const data = await readResource(movie, percent => {
      notice.textContent = '正在载入实机画面　' + percent
    }, controller.signal)
    if (controller.signal.aborted) return
    if (player.src) URL.revokeObjectURL(player.src)
    player.src = URL.createObjectURL(new Blob([data], {type:'video/mp4'}))
    buffer.hidden = true
    chapters.forEach(button => { button.disabled = false })
    playFrom(0)
  } catch {
    if (!controller.signal.aborted) showMovieError()
  }
}
player.onerror = showMovieError
player.ontimeupdate = markChapter
chapters.forEach(button => { button.onclick = () => playFrom(Number(button.dataset.start)) })
retry.onclick = loadMovie
document.querySelector('#watch').onclick = () => {
  cinema.showModal()
  if (!player.src || player.error) loadMovie()
  else playFrom(player.ended ? 0 : player.currentTime)
}
cinema.onclose = () => {
  loading?.abort()
  player.pause()
}

get.disabled = false
get.onclick = async () => {
  get.disabled = true
  label.textContent = '正在下载 0%'
  statusLine.textContent = '正在获取安装程序，请保持页面打开。'
  try {
    const installer = await readResource(release, progress => {
      label.textContent = progress === '100%' ? '正在校验文件' : '正在下载 ' + progress
      get.style.setProperty('--progress', progress)
    })
    const link = document.createElement('a')
    link.href = URL.createObjectURL(new Blob([installer], {type:'application/octet-stream'}))
    link.download = release.name
    document.body.append(link)
    link.click()
    link.remove()
    setTimeout(() => URL.revokeObjectURL(link.href), 60000)
    label.textContent = '重新下载'
    statusLine.textContent = '校验通过。双击下载的 .exe，按向导安装。'
  } catch (error) {
    label.textContent = '重试下载'
    statusLine.textContent = error.message === '校验失败' ? '校验失败，未保存。请刷新后重试。' : '下载中断，请检查网络后重试。'
  } finally {
    get.style.removeProperty('--progress')
    get.disabled = false
  }
}
