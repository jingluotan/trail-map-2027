import { clamp } from './map.js'

const smooth = t => t * t * (3 - 2 * t)

// A section of the run starts and ends in a straight lane beside a panel.
// Its cubic has linear y, so drawing and sampling share the same equation.
export function leg(from, to) {
  const x0 = from.x, x1 = to.x
  const start = from.exit, end = to.enter, dy = (end - start) / 3
  const path = 'M' + x0 + ' ' + from.y + 'V' + start + 'C' +
    [x0, start + dy, x1, end - dy, x1, end].join(' ') + 'V' + to.y
  return { from, to, start, end, path }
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
  return { x, y, lean: bank ? -Math.sign(to.x - from.x) * 32 * bank : 0, spray: bank }
}

export function runCourse(course, refresh) {
  const skier = document.querySelector('#skier')
  const spray = skier.querySelector('.spray')
  const route = document.querySelector('#route')
  const header = document.querySelector('header')
  const summit = document.querySelector('#summit img')
  const hint = document.querySelector('.hero-foot')
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const mobile = matchMedia('(max-width: 800px)')
  let geometry, frame = 0, scroll = scrollY, dirty = true, active = -1

  function measure() {
    const rect = course.getBoundingClientRect()
    const height = innerHeight, width = rect.width
    const margin = mobile.matches ? 24 : skier.offsetWidth * .55
    const panels = Array.from(course.querySelectorAll('.panel'))
    const stops = panels.map((panel, index) => {
      const box = panel.getBoundingClientRect()
      const y = box.top - rect.top + box.height / 2
      const lane = mobile.matches ? Math.min(40, width * .096) : width * .209
      const x = index % 2 ? lane : width - lane
      // Finish the turn before the text starts, even when a heading wraps.
      const enter = panel.querySelector('.heading').getBoundingClientRect().top - rect.top - margin
      const exit = panel.querySelector('.actions').getBoundingClientRect().bottom - rect.top + margin
      return { x, y, enter, exit, id: panel.parentElement.id }
    })
    const finish = document.querySelector('#finish').getBoundingClientRect()
    const end = finish.top - rect.top + finish.height * .21
    const origin = { x: width / 2, y: 0, exit: 0 }
    const all = [origin, ...stops, { x: width / 2, y: end, enter: end }]
    const legs = all.slice(1).map((point, i) => leg(all[i], point))
    geometry = { top: rect.top + scrollY, height, legs, stops }
    route.innerHTML = legs.map(({ path, to }) =>
      '<path d="' + path + '"/>' + (to.id ?
        '<path class="ink" data-for="' + to.id + '" pathLength="1" d="' + path + '"/>' : '')).join('')
    refresh()
    active = -1
    dirty = false
  }

  function draw() {
    frame = 0
    if (dirty) measure()
    const { top, height, legs, stops } = geometry
    const center = scroll - top + height * .52
    const departure = reduced.matches ? 0 : scroll / top
    summit.style.opacity = 1 - clamp((departure - .32) / .34)
    hint.style.opacity = 1 - clamp(departure / .26)
    const { x, y, lean, spray: amount } = pose(legs, center, reduced.matches)
    skier.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0) translate(-50%,-50%) rotate(' + lean + 'deg)'
    skier.style.opacity = reduced.matches ? Number(y > 0) : clamp(center / (height * .13))
    spray.style.opacity = amount
    const i = stops.findIndex(stop => Math.abs(stop.y - center) < height * .52)
    if (active !== i) {
      active = i
      document.querySelectorAll('#stops a').forEach((link, n) => {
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
