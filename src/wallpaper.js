import { contours, placeholder } from './art.js'
import { months, progress, postcardLayout, segment } from './map.js'

async function photoFor(goal, source) {
  const image = new Image()
  image.src = source
  try {
    await image.decode()
  } catch {
    image.src = placeholder(goal.id)
    await image.decode()
  }
  return image
}

function wrap(ctx, title, limit) {
  const lines = ['']
  for (const word of title.split(' ')) {
    const next = (lines.at(-1) + ' ' + word).trim()
    if (ctx.measureText(next).width > limit) lines.push(word)
    else lines[lines.length - 1] = next
  }
  return lines
}

export async function wallpaper(board, goals, state, imageFor, note = '') {
  const canvas = document.createElement('canvas')
  canvas.width = 1170
  canvas.height = 2532
  const ctx = canvas.getContext('2d')
  const ink = '#1c2733', snow = '#f4f1ea', dawn = '#e8a33d'
  // Compress empty months so adjacent postcards always have air between them.
  const inset = 165, width = canvas.width - 2 * inset, margin = 128
  // A note shortens the run a little so it prints between the lock-screen buttons.
  const items = postcardLayout(goals, state, width, note ? 1330 : 1415)
  const images = await Promise.all(items.map(({ goal }) => photoFor(goal, imageFor(goal))))
  await document.fonts.ready
  ctx.fillStyle = snow
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  ctx.save()
  ctx.scale(2.55, 2.55)
  ctx.translate(-540, 0)
  ctx.strokeStyle = ink
  ctx.lineWidth = .9
  ctx.globalAlpha = .09
  ctx.stroke(new Path2D(contours))
  ctx.restore()

  // Only the continuous contour field sits behind the lock-screen clock.
  ctx.fillStyle = ink
  ctx.textAlign = 'center'
  ctx.font = '114px Instrument'
  ctx.fillText(board.title, 585, 755)
  ctx.font = '34px Inter'
  ctx.fillText(board.subtitle, 585, 816)
  ctx.translate(inset, 893)
  ctx.lineCap = 'round'
  let prev = { x: width / 2, y: 0 }
  for (const item of items) {
    const path = segment(prev, item)
    const line = document.createElementNS('http://www.w3.org/2000/svg', 'path')
    line.setAttribute('d', path)
    const length = line.getTotalLength()
    ctx.setLineDash([10, 15])
    ctx.lineWidth = 4
    ctx.strokeStyle = ink
    ctx.stroke(new Path2D(path))
    const { fraction } = progress(item.goal, item)
    if (fraction) {
      ctx.setLineDash([fraction * length, length])
      ctx.lineWidth = 7
      ctx.strokeStyle = dawn
      ctx.stroke(new Path2D(path))
    }
    prev = item
  }
  ctx.setLineDash([])
  ctx.fillStyle = dawn
  ctx.beginPath()
  ctx.arc(width / 2, 0, 19, 0, Math.PI * 2)
  ctx.fill()
  for (const { goal, i, x, y, ...item } of items) {
    const { amount, total, label, fraction } = progress(goal, item)
    const west = x >= width / 2
    ctx.save()
    ctx.translate(x, y)
    ctx.scale(.95, .95)
    ctx.rotate(west ? .05 : -.05)
    ctx.fillStyle = '#fffdf7'
    ctx.shadowColor = '#1c273338'
    ctx.shadowBlur = 13
    ctx.shadowOffsetY = 7
    ctx.fillRect(-63, -91, 126, 182)
    ctx.shadowColor = 'transparent'
    ctx.drawImage(images[i], -55, -83, 110, 165)
    ctx.fillStyle = fraction === 1 ? dawn : ink
    ctx.beginPath()
    ctx.arc(0, -87, 10, 0, Math.PI * 2)
    ctx.fill()
    ctx.restore()

    ctx.save()
    const textX = x + (west ? -90 : 90)
    const limit = inset + (west ? textX : width - textX) - margin
    ctx.translate(textX, y)
    ctx.textAlign = west ? 'right' : 'left'
    ctx.font = '59px Instrument'
    const lines = wrap(ctx, goal.title, limit)
    const offset = -22 - (lines.length - 1) * 30
    ctx.fillStyle = ink
    lines.forEach((line, n) => ctx.fillText(line, 0, offset + 48 + n * 60, limit))
    ctx.font = '600 25px Inter'
    ctx.letterSpacing = '2px'
    ctx.fillText(months[item.month].toUpperCase() + '   —   ' + label.toUpperCase(), 0, offset - 24, limit)
    const barX = west ? -208 : 0, barY = offset + 60 * lines.length + 14
    ctx.fillStyle = '#1c27332b'
    ctx.fillRect(barX, barY, 208, 7)
    ctx.fillStyle = dawn
    ctx.fillRect(barX, barY, 208 * amount / total, 7)
    ctx.restore()
  }
  if (note) {
    ctx.setTransform(1, 0, 0, 1, 0, 0)
    ctx.textAlign = 'center'
    ctx.fillStyle = ink
    ctx.font = '600 20px Inter'
    ctx.letterSpacing = '4px'
    ctx.globalAlpha = .6
    ctx.fillText(board.note.label.toUpperCase(), 585, 2352)
    ctx.letterSpacing = '0px'
    ctx.globalAlpha = .85
    ctx.font = 'italic 34px Instrument'
    wrap(ctx, '\u201C' + note + '\u201D', 760).slice(0, 3)
      .forEach((line, n) => ctx.fillText(line, 585, 2398 + n * 40, 760))
    ctx.globalAlpha = 1
  }
  const png = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'))
  if (!png) throw new Error('PNG export failed')
  const link = document.createElement('a')
  link.download = 'trail-map-2027.png'
  link.href = URL.createObjectURL(png)
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 30000)
}
