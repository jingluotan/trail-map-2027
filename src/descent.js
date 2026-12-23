import { clamp } from './map.js'

const smooth = t => t * t * (3 - 2 * t)

// Offset each edge along the curve normal so the tracks stay separate in turns.
export function tracks({ from, to, start, end }, gap) {
  const dx = to.x - from.x, dy = end - start
  return [-gap / 2, gap / 2].map(offset => {
    let d = 'M' + (from.x + offset) + ' ' + from.y + 'V' + start
    for (let j = 1; j <= 80; j++) {
      const t = j / 80
      const tangent = dx * 6 * t * (1 - t)
      const scale = offset / Math.hypot(tangent, dy)
      const x = from.x + dx * smooth(t) + dy * scale
      const y = start + dy * t - tangent * scale
      d += 'L' + x.toFixed(2) + ' ' + y.toFixed(2)
    }
    return d + 'V' + to.y
  })
}

export function leg(from, to) {
  return { from, to, start: from.exit, end: to.enter }
}

export function pose(legs, center, reduced) {
  const current = legs.find(part => center < part.to.y) ?? legs.at(-1)
  const { from, to, start, end } = current
  const t = clamp((center - from.y) / (to.y - from.y))
  if (reduced) {
    const stop = t < .5 ? from : to
    return { x: stop.x, y: stop.y, lean: 0, spray: 0 }
  }
  // A short pause at each stop, driven entirely by scroll distance.
  const travel = clamp((t - .075) / .85)
  const y = from.y + (to.y - from.y) * (travel - Math.sin(2 * Math.PI * travel) / (2 * Math.PI) * .45)
  const turn = clamp((y - start) / (end - start))
  const x = from.x + (to.x - from.x) * smooth(turn)
  const bank = 4 * turn * (1 - turn)
  const skid = to.id === 'finish' ? smooth(clamp((turn - .64) / .36)) : 0
  const lean = -Math.sign(to.x - from.x) * (38 * bank + 13 * skid)
  return { x, y, lean: lean || 0, spray: Math.max(bank, 4 * skid * (1 - skid)) }
}

export function runCourse(course, refresh) {
  const skier = document.querySelector('#skier')
  const spray = skier.querySelector('.spray')
  const route = document.querySelector('#route')
  const tracksLayer = route.querySelector('#tracks')
  const peaks = document.querySelector('.peaks')
  const pines = document.querySelector('.pines')
  const gate = document.querySelector('#gate')
  const nav = document.querySelector('#stops')
  const header = document.querySelector('header')
  const summit = document.querySelector('#summit img')
  const hint = document.querySelector('.hero-foot')
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const mobile = matchMedia('(max-width: 800px)')
  let geometry, frame = 0, scroll = scrollY, dirty = true, active = -1
  for (let n = 0; n < 20; n++) {
    const spark = document.createElement('i')
    const angle = n * 2.4
    spark.style.setProperty('--dx', Math.cos(angle) * (32 + n % 4 * 11) + 'cqw')
    spark.style.setProperty('--dy', Math.sin(angle) * (18 + n % 3 * 7) + 'cqw')
    spark.style.animationDelay = (n % 5) * 29 + 'ms'
    gate.querySelector('.sparkles').append(spark)
  }

  function measure() {
    const rect = course.getBoundingClientRect()
    const height = innerHeight, width = rect.width
    const size = skier.offsetWidth
    const margin = size * (mobile.matches ? .73 : .55)
    const panels = Array.from(course.querySelectorAll('.panel'))
    const stops = panels.map((panel, index) => {
      const box = panel.getBoundingClientRect()
      const y = box.top - rect.top + box.height / 2
      const lane = mobile.matches ? Math.min(60, width * .096) : width * .209
      const x = index % 2 ? lane : width - lane
      // Finish the turn before the text starts, even when a heading wraps.
      const enter = panel.querySelector('.heading').getBoundingClientRect().top - rect.top - margin
      const actions = panel.querySelector('.actions')
      const exit = box.top - rect.top + actions.offsetTop + actions.offsetHeight + margin
      return { x, y, enter, exit, panel, half: box.height / 2, id: panel.parentElement.id }
    })
    const banner = gate.getBoundingClientRect()
    const end = banner.bottom - rect.top - skier.offsetHeight * .5
    const stop = { x: banner.left - size * .42, y: end, enter: end, id: 'finish' }
    const origin = { x: width / 2, y: 0, exit: 0 }
    const all = [origin, ...stops, stop]
    const legs = all.slice(1).map((point, i) => leg(all[i], point))
    geometry = { top: rect.top + scrollY, height, legs, stops, length: rect.height, end }
    route.style.height = height * 1.5 + 'px'
    tracksLayer.innerHTML = legs.map(part => {
      const pair = tracks(part, size * .17).map(d => '<path pathLength="1" d="' + d + '"/>').join('')
      return '<g>' + pair + '</g><g class="ink" data-for="' + part.to.id + '">' + pair + '</g>'
    }).join('')
    refresh()
    active = -2
    dirty = false
  }

  function draw() {
    frame = 0
    if (dirty) measure()
    const { top, height, legs, stops, length, end } = geometry
    const center = scroll - top + height * .52
    const departure = reduced.matches ? 0 : scroll / top
    summit.style.opacity = 1 - clamp((departure - .32) / .34)
    hint.style.opacity = 1 - clamp(departure / .26)
    const { x, y, lean, spray: amount } = pose(legs, center, reduced.matches)
    skier.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0) translate(-50%,-50%) rotate(' + lean + 'deg)'
    skier.style.opacity = reduced.matches ? Number(y > 0) : clamp(center / (height * .13))
    spray.style.opacity = amount
    // Only the visible snow behind the skier needs a surface, even on long runs.
    const offset = y - height * 1.5
    route.style.transform = 'translateY(' + offset + 'px)'
    tracksLayer.style.transform = 'translateY(' + -offset + 'px)'
    const drift = reduced.matches ? 0 : clamp((scroll - top) / (length - height)) - .5
    peaks.style.transform = 'translateY(' + -drift * 18 + 'vh)'
    pines.style.transform = 'translateY(' + -drift * 37 + 'vh)'
    gate.classList.toggle('arrived', y >= end - 1)
    for (const stop of stops) {
      const distance = stop.y - center
      stop.panel.classList.toggle('in-view', distance < stop.half + height * .48 && distance > -stop.half - height * .52)
    }
    const i = center < 0 || center > stops.at(-1).exit + height * .18 ? -1 :
      stops.findIndex((stop, n) => !stops[n + 1] || center < (stop.y + stops[n + 1].y) / 2)
    if (active !== i) {
      active = i
      if (i >= 0) nav.style.setProperty('--step', i)
      nav.querySelectorAll('a').forEach((link, n) => {
        if (n === i) link.setAttribute('aria-current', 'step')
        else link.removeAttribute('aria-current')
      })
    }
    header.classList.toggle('on-trail', scroll > top * .35)
  }

  function request() {
    scroll = scrollY
    if (!frame) frame = requestAnimationFrame(draw)
  }
  function resize() { dirty = true; request() }
  window.addEventListener('scroll', request, { passive: true })
  window.addEventListener('resize', resize)
  reduced.addEventListener('change', request)
  const observer = new ResizeObserver(resize)
  observer.observe(course)
  for (const panel of course.querySelectorAll('.panel')) observer.observe(panel)
  document.fonts.ready.then(resize)
  request()
  return resize
}
