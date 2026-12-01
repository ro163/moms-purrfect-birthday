import { CanvasTexture, RepeatWrapping, SRGBColorSpace } from 'three'
import type { MemoryItem } from '@/data/content'
import { assetUrl } from '@/game/engine/assets'

const EMOJI_FONT = '"Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif'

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

// أرضية خشب
export function createPlankTexture() {
  const { canvas, g } = makeCanvas(512, 512)
  const tones = ['#e2c3a3', '#d9b794', '#e6cbae', '#dcbc9b']
  const h = 64
  for (let i = 0; i < 8; i++) {
    g.fillStyle = tones[i % 4]
    g.fillRect(0, i * h, 512, h)
    g.fillStyle = 'rgba(120,80,50,0.35)'
    g.fillRect(0, i * h, 512, 3)
    g.fillRect((i * 173) % 512, i * h, 3, h)
    g.strokeStyle = 'rgba(120,80,50,0.12)'
    for (let k = 0; k < 6; k++) {
      const y = i * h + 10 + k * 9
      g.beginPath()
      g.moveTo(0, y)
      g.bezierCurveTo(150, y - 4, 350, y + 4, 512, y)
      g.stroke()
    }
  }
  const tex = new CanvasTexture(canvas)
  tex.wrapS = tex.wrapT = RepeatWrapping
  tex.repeat.set(2, 4)
  return finish(tex)
}

// ورق حيطان مقلّم
export function createWallpaperTexture() {
  const { canvas, g } = makeCanvas(256, 256)
  g.fillStyle = '#fbe3ec'
  g.fillRect(0, 0, 256, 256)
  g.fillStyle = '#f7d1e1'
  for (let x = 0; x < 256; x += 64) g.fillRect(x, 0, 32, 256)
  g.fillStyle = 'rgba(255,255,255,0.7)'
  for (let y = 24; y < 256; y += 64) {
    for (let x = 16; x < 256; x += 64) {
      g.beginPath()
      g.arc(x, y, 4, 0, Math.PI * 2)
      g.fill()
    }
  }
  const tex = new CanvasTexture(canvas)
  tex.wrapS = tex.wrapT = RepeatWrapping
  tex.repeat.set(6, 2)
  return finish(tex)
}

// سما الليل من الشباك
export function createNightTexture() {
  const { canvas, g } = makeCanvas(256, 340)
  const grad = g.createLinearGradient(0, 0, 0, 340)
  grad.addColorStop(0, '#1b1440')
  grad.addColorStop(1, '#6b4a8f')
  g.fillStyle = grad
  g.fillRect(0, 0, 256, 340)
  g.fillStyle = '#ffffff'
  for (let i = 0; i < 60; i++) {
    g.globalAlpha = 0.4 + Math.random() * 0.6
    g.beginPath()
    g.arc(Math.random() * 256, Math.random() * 340, Math.random() * 1.6 + 0.4, 0, Math.PI * 2)
    g.fill()
  }
  g.globalAlpha = 0.25
  g.fillStyle = '#fff7c2'
  g.beginPath()
  g.arc(178, 78, 46, 0, Math.PI * 2)
  g.fill()
  g.globalAlpha = 1
  g.beginPath()
  g.arc(178, 78, 28, 0, Math.PI * 2)
  g.fill()
  return finish(new CanvasTexture(canvas))
}

// برواز مقفول
export function createLockedTexture() {
  const { canvas, g } = makeCanvas(512, 512)
  const grad = g.createLinearGradient(0, 0, 512, 512)
  grad.addColorStop(0, '#cdbbea')
  grad.addColorStop(1, '#a893cf')
  g.fillStyle = grad
  g.fillRect(0, 0, 512, 512)
  g.fillStyle = 'rgba(255,255,255,0.55)'
  g.font = '300px sans-serif'
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.fillText('؟', 256, 270)
  return finish(new CanvasTexture(canvas))
}

// برواز الذكرى: إيموجي، ولو فيه صورة بتتحمّل وتتحط مكانه
export function createMemoryTexture(m: MemoryItem) {
  const size = 512
  const { canvas, g } = makeCanvas(size, size)
  const tex = new CanvasTexture(canvas)

  const grad = g.createLinearGradient(0, 0, size, size)
  grad.addColorStop(0, '#fde8f1')
  grad.addColorStop(1, '#d8c4f5')
  g.fillStyle = grad
  g.fillRect(0, 0, size, size)
  g.font = `260px ${EMOJI_FONT}`
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.fillText(m.emoji, size / 2, size / 2 + 16)

  if (m.image) {
    const img = new Image()
    img.onload = () => {
      const s = Math.max(size / img.width, size / img.height)
      const w = img.width * s
      const h = img.height * s
      g.drawImage(img, (size - w) / 2, (size - h) / 2, w, h)
      tex.needsUpdate = true
    }
    img.src = assetUrl(m.image)
  }
  return finish(tex)
}