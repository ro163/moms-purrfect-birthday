import { CanvasTexture, RepeatWrapping, SRGBColorSpace } from 'three'

function makeCanvas(w: number, h: number) {
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  return { canvas, g: canvas.getContext('2d')! }
}

function finish(tex: CanvasTexture) {
  tex.colorSpace = SRGBColorSpace
  tex.needsUpdate = true
  return tex
}

function rr(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  g.beginPath()
  g.moveTo(x + r, y)
  g.lineTo(x + w - r, y)
  g.quadraticCurveTo(x + w, y, x + w, y + r)
  g.lineTo(x + w, y + h - r)
  g.quadraticCurveTo(x + w, y + h, x + w - r, y + h)
  g.lineTo(x + r, y + h)
  g.quadraticCurveTo(x, y + h, x, y + h - r)
  g.lineTo(x, y + r)
  g.quadraticCurveTo(x, y, x + r, y)
  g.closePath()
}

// أرضية رخام شطرنج
export function createMarbleTexture() {
  const { canvas, g } = makeCanvas(512, 512)
  const half = 256
  for (let r = 0; r < 2; r++) {
    for (let c = 0; c < 2; c++) {
      g.fillStyle = (r + c) % 2 === 0 ? '#fff4e0' : '#f6d3e2'
      g.fillRect(c * half, r * half, half, half)
    }
  }
  g.strokeStyle = 'rgba(180,140,170,0.18)'
  g.lineWidth = 2
  for (let i = 0; i < 14; i++) {
    g.beginPath()
    const y = Math.random() * 512
    g.moveTo(0, y)
    g.bezierCurveTo(150, y + (Math.random() - 0.5) * 80, 350, y + (Math.random() - 0.5) * 80, 512, y)
    g.stroke()
  }
  g.strokeStyle = 'rgba(232,199,122,0.55)'
  g.lineWidth = 4
  g.strokeRect(0, 0, 512, 512)
  g.beginPath()
  g.moveTo(256, 0)
  g.lineTo(256, 512)
  g.moveTo(0, 256)
  g.lineTo(512, 256)
  g.stroke()
  const tex = new CanvasTexture(canvas)
  tex.wrapS = tex.wrapT = RepeatWrapping
  tex.repeat.set(6.5, 6.5)
  return finish(tex)
}

// ورق حيطان القلعة
export function createCastleWallTexture() {
  const { canvas, g } = makeCanvas(256, 256)
  g.fillStyle = '#fbe9f0'
  g.fillRect(0, 0, 256, 256)
  g.fillStyle = '#f6d3e2'
  for (let x = 0; x < 256; x += 64) g.fillRect(x, 0, 32, 256)
  g.fillStyle = 'rgba(232,199,122,0.8)'
  for (let x = 0; x < 256; x += 64) {
    g.fillRect(x, 0, 2, 256)
    g.fillRect(x + 32, 0, 2, 256)
  }
  g.fillStyle = 'rgba(255,255,255,0.8)'
  for (let y = 32; y < 256; y += 64) {
    for (let x = 16; x < 256; x += 64) {
      g.beginPath()
      g.arc(x, y, 4, 0, Math.PI * 2)
      g.fill()
    }
  }
  const tex = new CanvasTexture(canvas)
  tex.wrapS = tex.wrapT = RepeatWrapping
  tex.repeat.set(8, 2.5)
  return finish(tex)
}

// زجاج ملوّن (شكل قوس)
export function createStainedGlassTexture() {
  const w = 256
  const h = 400
  const { canvas, g } = makeCanvas(w, h)
  g.clearRect(0, 0, w, h)
  g.save()
  g.beginPath()
  g.moveTo(0, h)
  g.lineTo(0, w / 2)
  g.arc(w / 2, w / 2, w / 2, Math.PI, 0)
  g.lineTo(w, h)
  g.closePath()
  g.clip()

  const colors = ['#f4a6c6', '#d8c4f5', '#ffd98a', '#9fd8ff', '#ff8fb8', '#b79be6', '#9fd8c4']
  const cols = 4
  const rows = 8
  const cw = w / cols
  const ch = h / rows
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      g.fillStyle = colors[(r * 3 + c * 5 + ((r * c) % 3)) % colors.length]
      g.fillRect(c * cw, r * ch, cw, ch)
    }
  }
  g.fillStyle = 'rgba(255,255,255,0.28)'
  g.beginPath()
  g.arc(w * 0.3, h * 0.28, 60, 0, Math.PI * 2)
  g.fill()

  g.strokeStyle = '#4b3a8c'
  g.lineWidth = 6
  for (let r = 0; r <= rows; r++) {
    g.beginPath()
    g.moveTo(0, r * ch)
    g.lineTo(w, r * ch)
    g.stroke()
  }
  for (let c = 0; c <= cols; c++) {
    g.beginPath()
    g.moveTo(c * cw, 0)
    g.lineTo(c * cw, h)
    g.stroke()
  }
  g.restore()
  g.strokeStyle = '#4b3a8c'
  g.lineWidth = 8
  g.beginPath()
  g.moveTo(0, h)
  g.lineTo(0, w / 2)
  g.arc(w / 2, w / 2, w / 2, Math.PI, 0)
  g.lineTo(w, h)
  g.stroke()
  return finish(new CanvasTexture(canvas))
}

// لافتة "كل سنة وإنتي طيبة"
export function createBannerTexture(text: string) {
  const W = 1536
  const H = 270
  const { canvas, g } = makeCanvas(W, H)
  const tex = new CanvasTexture(canvas)
  tex.colorSpace = SRGBColorSpace

  function draw() {
    g.clearRect(0, 0, W, H)
    const grad = g.createLinearGradient(0, 0, W, 0)
    grad.addColorStop(0, '#f4a6c6')
    grad.addColorStop(0.5, '#c9a7ef')
    grad.addColorStop(1, '#f4a6c6')
    g.fillStyle = grad
    rr(g, 10, 10, W - 20, H - 20, 44)
    g.fill()
    g.lineWidth = 10
    g.strokeStyle = '#ffd98a'
    g.stroke()
    g.fillStyle = '#ffffff'
    g.font = '800 112px "Cairo Variable","Segoe UI",Tahoma,sans-serif'
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    g.direction = 'rtl'
    g.shadowColor = 'rgba(91,63,140,0.55)'
    g.shadowBlur = 14
    g.fillText(text, W / 2, H / 2 + 8)
    tex.needsUpdate = true
  }
  draw()
  if (document.fonts?.load) {
    document.fonts
      .load('800 112px "Cairo Variable"')
      .then(draw)
      .catch(() => {})
  }
  return tex
}