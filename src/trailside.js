import { months } from './map.js'
import { trackX } from './descent.js'

// Etched trail-side pieces. Every drawing uses ink lines on snow, with amber
// kept to the slalom flag and the lodge windows.
const paper = '#fbf8f1'
const art = {
  sign: (label, flip) => '<svg viewBox="0 0 60 74"><g fill="' + paper + '" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round" stroke-linecap="round">' +
    '<path d="M27 22h6v50h-6z"/><path d="M29 30v12m2 6v14" stroke-width=".7"/>' +
    '<path transform="' + (flip ? 'translate(60 0) scale(-1 1)' : '') + '" d="M4 6h43l9 10-9 10H4z"/>' +
    '<path d="M8 23h33M8 9h12" stroke-width=".6" opacity=".5"/><path d="M15 72q15-6 30 0" fill="none"/>' +
    '<path d="M5 6q8-4 18-1q9-3 22 0" fill="none" stroke-width="2.2" stroke="' + paper + '"/></g>' +
    '<text x="' + (flip ? 34 : 26) + '" y="20" text-anchor="middle" fill="currentColor" font-size="11" font-weight="650" letter-spacing="1.3" font-family="Inter,sans-serif">' + label + '</text></svg>',
  pines: seed => {
    const trees = [[30, 92, 1.25], [58, 96, 1.75], [86, 94, 1.1]]
    if (seed % 2) trees.reverse()
    return '<svg viewBox="0 0 110 100"><g fill="' + paper + '" stroke="currentColor" stroke-width=".9" stroke-linejoin="round">' +
      trees.map(([x, y, s], i) => '<g transform="translate(' + (seed % 3 && i === 1 ? x + 4 : x) + ' ' + y + ') scale(' + s + ')">' +
        '<path d="M0 3v-4" stroke-width="1.4"/>' +
        '<path d="M0-40l-4 18 2-1-5 13 3-2-5 13h18l-5-13 3 2-5-13 2 1Z"/>' +
        '<path d="M1-31l2 5M1-24l4 6M1-17l3 4M1-11l6 8M2-5l4 3" stroke-width=".6"/></g>').join('') +
      '<path d="M4 97q50-9 102 0" fill="none"/><path d="M18 99h6m40 0h9" stroke-width=".6"/></g></svg>'
  },
  flag: amber => '<svg viewBox="0 0 32 80"><g stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round">' +
    '<path d="M7 6v70"/><path d="M7 9l21 8-21 8z" fill="' + (amber ? 'var(--dawn)' : paper) + '"/>' +
    (amber ? '' : '<path d="M10 13l5 6m-5 0 3 3m2-9 6 7" stroke-width=".7"/>') +
    '<path d="M1 77q7-4 14 0" fill="none"/></g></svg>',
  lodge: () => '<svg viewBox="0 0 150 110"><g fill="' + paper + '" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round" stroke-linecap="round">' +
    '<path d="M111 40V18h10v30" /><path d="M116 13q-7-5 0-9q6-4 1-9M121 10q6-4 2-8" fill="none" stroke-width=".8" opacity=".7"/>' +
    '<path d="M24 54v46h102V54"/><path d="M8 62 75 12l67 50"/>' +
    '<path d="M27 50 75 17l48 33M38 42h74M50 33h50M62 24h26" fill="none" stroke-width=".6"/>' +
    '<path d="M8 62 75 12l67 50" fill="none" stroke="' + paper + '" stroke-width="3" transform="translate(0 -2)"/>' +
    '<path d="M66 100V74h18v26"/><path d="M36 70h18v14H36zM96 70h18v14H96z" fill="var(--dawn)" fill-opacity=".72"/>' +
    '<path d="M45 70v14m-9-7h18m51-7v14m-9-7h18M28 60h94M28 92h38m18 0h38" fill="none" stroke-width=".6"/>' +
    '<path d="M2 101q73-9 146 0" fill="none"/></g></svg>',
  chair: () => '<svg viewBox="0 0 30 46"><g fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round">' +
    '<circle cx="15" cy="3" r="2.4" fill="' + paper + '"/><path d="M15 5v15M5 20h20M5 20v13h20V20M7 40h16M8 33v7m14-7v7"/>' +
    '<path d="M7 27h16" stroke-width=".6"/></g></svg>'
}

const overlaps = (a, b) => a.x - a.w / 2 < b.x + b.w / 2 && b.x - b.w / 2 < a.x + a.w / 2 &&
  a.y - a.h / 2 < b.y + b.h / 2 && b.y - b.h / 2 < a.y + a.h / 2

// Pure layout: spaces between panels only, clear of the track and each other.
export function layout({ width, size, legs, stops, sofar, finish }) {
  const unit = Math.max(size * .8, 60)
  const edge = Math.min(24, width * .03)
  const clear = size * .45
  const items = []
  const gaps = [{ top: 0, bottom: stops[0].top }]
  stops.forEach((stop, i) => gaps.push({ top: stop.bottom, bottom: stops[i + 1]?.top ?? sofar.top }))
  gaps.push({ top: sofar.bottom, bottom: finish })
  for (const gap of gaps) {
    gap.lo = gap.top
    gap.hi = gap.bottom
    gap.top += unit * .3
    gap.bottom -= unit * .3
    gap.months = []
  }
  for (let m = 0; m < 12; m++) {
    const k = stops.findIndex(stop => m <= stop.month)
    gaps[k < 0 ? stops.length : k].months.push(m)
  }
  function fits(item, gap) {
    if (item.y - item.h / 2 < gap.lo || item.y + item.h / 2 > gap.hi) return false
    if (item.x - item.w / 2 < edge || item.x + item.w / 2 > width - edge) return false
    if (item.y - item.h / 2 < 0 || item.y + item.h / 2 > finish) return false
    if (!item.track) for (const t of [-.5, 0, .5]) {
      if (Math.abs(trackX(legs, item.y + t * item.h) - item.x) < clear + item.w / 2) return false
    }
    if (item.y + item.h / 2 > sofar.top && item.y - item.h / 2 < sofar.bottom &&
      item.x + item.w / 2 > sofar.left && item.x - item.w / 2 < sofar.right) return false
    return !items.some(other => overlaps(item, other))
  }
  const put = (item, gap) => fits(item, gap) && items.push(item)

  // The lift takes the top of the roomiest middle gap; signs share the rest.
  const middle = gaps.slice(1, stops.length)
  const liftGap = middle.reduce((best, gap) =>
    gap.bottom - gap.top - gap.months.length * unit * .7 > best.bottom - best.top - best.months.length * unit * .7 ? gap : best, middle[0])
  const drop = Math.min(width * .08, unit * .6), tower = unit * .9
  const band = drop + tower
  if (liftGap && liftGap.bottom - liftGap.top > band + liftGap.months.length * unit * .5) {
    const top = liftGap.top
    const lift = { type: 'lift', x: width / 2, y: top + band / 2, w: width, h: band, track: true, top, drop, tower }
    items.push(lift)
    liftGap.top = top + band + unit * .15
  }

  gaps.forEach((gap, g) => {
    const span = gap.bottom - gap.top
    gap.months.forEach((m, j) => {
      const w = Math.max(unit * .62, 52), h = w * 74 / 60
      const y = gap.top + span * (j + 1) / (gap.months.length + 1)
      const reach = [-.5, 0, .5].map(t => trackX(legs, y + t * h))
      const at = reach[1]
      const prefer = (m % 2 ? 1 : -1) * (at > width / 2 ? -1 : 1)
      for (const side of [prefer, -prefer]) {
        const near = side > 0 ? Math.max(...reach) : Math.min(...reach)
        const sign = { type: 'sign', label: months[m].toUpperCase(), y, w, h, x: near + side * (clear + w / 2 + unit * .08), flip: side < 0 }
        if (put(sign, gap)) break
      }
    })
  })

  const lodgeGap = [gaps.at(-1), gaps.at(-2)].find(gap => gap.bottom - gap.top > unit * 1.2)
  if (lodgeGap) {
    const w = unit * 1.55, h = unit * 1.14, y = lodgeGap.bottom - h / 2
    for (const x of [width * .86, width * .8, width - edge - w / 2, width * .16, edge + w / 2]) {
      if (put({ type: 'lodge', x, y, w, h }, lodgeGap)) break
    }
  }

  // One pair of slalom flags straddles the track in the first roomy gap.
  for (const gap of gaps.slice(1, -1)) {
    const w = unit * .34, h = unit * .84
    const pair = [.85, .6, .35].map(f => {
      const y = gap.top + (gap.bottom - gap.top) * f, at = trackX(legs, y)
      return [-1, 1].map(side => ({ type: 'flag', amber: side < 0, x: at + side * unit * .62, y, w, h, track: true }))
    }).find(pair => pair.every(item => fits(item, gap)))
    if (pair) { items.push(...pair); break }
  }

  gaps.forEach((gap, g) => {
    const w = unit * 1.15, h = unit * 1.05
    for (const f of g % 2 ? [.3, .82] : [.72, .22]) {
      const y = gap.top + (gap.bottom - gap.top) * f
      const xs = [edge + w / 2, width - edge - w / 2, width * .5, width * .3, width * .7]
      if (g % 2) xs.reverse()
      for (const x of xs) if (put({ type: 'grove', x, y, w, h, seed: g * 2 + (f > .5) }, gap)) break
    }
  })
  return items
}

export function trailside(layer) {
  let lift = null, chairs = []
  function ride(shift) {
    lift.moved = shift
    chairs.forEach((chair, i) => {
      const p = ((i / chairs.length - shift) % 1 + 1) % 1
      const x = lift.x1 + (lift.x2 - lift.x1) * p - lift.w / 2
      const y = lift.y1 + (lift.y2 - lift.y1) * p - lift.w * .05
      chair.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0)'
    })
  }
  return {
    place(geometry) {
      const items = layout(geometry)
      lift = null
      chairs = []
      layer.innerHTML = items.map(item => {
        if (item.type === 'lift') {
          lift = { ...item, x1: -item.w * .08, x2: item.w * 1.08, y1: item.top + 4, y2: item.top + 4 + item.drop }
          const slope = (lift.y2 - lift.y1) / (lift.x2 - lift.x1)
          const at = x => Math.round(lift.y1 + (x - lift.x1) * slope - item.top)
          const towers = [.1, .9].map(f => Math.round(f * item.w))
            .filter(x => Math.abs(trackX(geometry.legs, lift.y1 + (x - lift.x1) * slope + item.tower * .6) - x) > geometry.size * .6)
          return '<svg class="lift" style="top:' + item.top + 'px;height:' + item.h + 'px" viewBox="0 0 ' + item.w + ' ' + item.h + '">' +
            '<path d="M' + lift.x1 + ' ' + at(lift.x1) + 'L' + lift.x2 + ' ' + at(lift.x2) + 'M' + lift.x1 + ' ' + (at(lift.x1) + 7) + 'L' + lift.x2 + ' ' + (at(lift.x2) + 7) + '"/>' +
            towers.map(x => '<path class="tower" d="M' + x + ' ' + (at(x) - 3) + 'V' + item.h + 'm-6 0h12M' + (x - 11) + ' ' + (at(x) - 3) + 'h22M' + (x - 2) + ' ' + (at(x) + 12) + 'l4 8m-4 0 4 8"/>').join('') +
            '</svg>' + [0, 1, 2, 3].map(() => '<div class="chair">' + art.chair() + '</div>').join('')
        }
        const svg = item.type === 'sign' ? art.sign(item.label, item.flip) : item.type === 'flag' ? art.flag(item.amber)
          : item.type === 'grove' ? art.pines(item.seed) : art.lodge()
        return '<div class="' + item.type + '" style="width:' + item.w.toFixed(1) + 'px;height:' + item.h.toFixed(1) +
          'px;transform:translate(' + (item.x - item.w / 2).toFixed(1) + 'px,' + (item.y - item.h / 2).toFixed(1) + 'px)">' + svg + '</div>'
      }).join('')
      if (lift) {
        chairs = Array.from(layer.querySelectorAll('.chair'))
        const w = geometry.size * .34
        for (const chair of chairs) Object.assign(chair.style, { width: w + 'px', height: w * 46 / 30 + 'px' })
        lift.w = w
        ride(0)
      }
    },
    // Chairs ride the cable at their own pace, a slow parallax against the page.
    move(scroll, height, still) {
      if (!lift || lift.top > scroll + height || lift.top + lift.h < scroll) return
      const shift = still ? 0 : scroll * .22 / (lift.x2 - lift.x1)
      if (lift.moved !== shift) ride(shift)
    }
  }
}
