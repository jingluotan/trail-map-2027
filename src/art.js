const symbols = {
  graduate: 'M2 13 18 6 34 13 18 20ZM8 16v9q10 7 20 0v-9M33 14v11l-1 3h2l-1-3',
  phd: 'M3 9h30v20H3zM3 9l15 12L33 9M3 29l11-11M33 29 22 18',
  ski: 'M2 29 16 6l13 23ZM21 15l4-6 10 20h-6M9 18l5-2 3 3 4-4M26 19l3-2',
  paper: 'M7 29V4h16l6 6v22H7ZM23 4v7h6M12 15h12M12 20h12M12 25h7',
  internship: 'M3 11h30v19H3zM12 11V6h12v5M3 18q15 6 30 0M16 19h4v5h-4z',
  help100: 'M23 13a5 5 0 1 1-10 0 5 5 0 1 1 10 0ZM9 30v-2a9 8 0 1 1 18 0v2ZM10 10a4 4 0 1 0 0 8M26 10a4 4 0 1 1 0 8M9 20a7 7 0 0 0-7 7h4M27 20a7 7 0 0 1 7 7h-4'
}
export function icon(id) {
  return '<svg viewBox="0 0 36 36" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="' + symbols[id] + '"/></svg>'
}

// Sample a warped height field once. Sharing edge crossings keeps isolines continuous.
function terrain() {
  const { sin, cos, hypot } = Math
  const elevation = (x, y) => {
    const a = x + 40*sin(y/69) + 13*cos((x+y)/32) + 4*sin(y/15)
    const b = y + 25*cos(x/81) + 9*sin((y-x)/38) + 4*cos(x/17)
    return .46*sin((a+b)/203) + .29*cos((a-b)/148) + .17*sin(a/95)*cos(b/116)
      - .33*cos(hypot(a-1170, b-420)/91) + .035*cos((a+2*b)/65)
  }
  const step = 6, rows = 170, cols = 272
  const field = Array.from({ length: rows + 1 }, (_, y) =>
    Array.from({ length: cols + 1 }, (_, x) => elevation(x*step, y*step)))
  let d = ''
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    const v = [field[y][x],field[y][x+1],field[y+1][x+1],field[y+1][x]]
    const lo = Math.min(...v), hi = Math.max(...v)
    for (let level = Math.ceil(lo * 12) / 12; level <= hi; level += 1/12) {
      const cross = []
      for (let i = 0; i < 4; i++) {
        const a = v[i], b = v[(i+1)%4]
        if ((a < level) === (b < level)) continue
        const t = (level - a) / (b - a)
        const px = x + [t,1,1-t,0][i], py = y + [0,t,1,1-t][i]
        cross.push((px*step).toFixed(1) + ' ' + (py*step).toFixed(1))
      }
      if (cross.length) d += 'M' + cross.join(' ')
    }
  }
  return d
}
export const contours = terrain()
// Mirror the terrain at the tile boundaries to keep contours continuous on a long page.
export const paper = '<svg xmlns="http://www.w3.org/2000/svg"><defs>' +
  '<path id="contour" d="' + contours + '" stroke="currentColor" fill="none" stroke-linecap="round"/>' +
  '<pattern id="terrain" width="3264" height="2040" patternUnits="userSpaceOnUse">' +
  '<g id="row"><use href="#contour"/><use href="#contour" transform="translate(3264 0) scale(-1 1)"/></g>' +
  '<use href="#row" transform="translate(0 2040) scale(1 -1)"/></pattern></defs>' +
  '<rect width="100%" height="100%" fill="url(#terrain)"/></svg>'

// A small engraved mountain range for the map margin and interim postcards.
export function mountains() {
  let seed = 2027
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647
  function ridge(points, shade, trees) {
    let path = '', hatch = '', forest = ''
    for (let i = 1; i < points.length; i++) {
      const [x,y] = points[i-1], [u,v] = points[i]
      let jitter = 0
      for (let j = x; j < u; j += 2) {
        jitter = jitter * .84 + (random() - .5) * 5
        const top = Math.round(y + (v-y)*(j-x)/(u-x) + jitter)
        path += (path ? 'L' : 'M') + j + ' ' + top
        const length = (v > y ? .94 : .12) * (15 + 60 * Math.sin(Math.PI*(j-x)/(u-x))) * (.4 + random()*.6)
        hatch += 'M' + j + ' ' + top + 'l' + Math.round(-length*.52) + ' ' + Math.round(length)
        if (trees && random() < .5 && j < 520) {
          const h = (6 + 38 * random()) * (1 - j/620)
          forest += '<path transform="translate(' + j + ' ' + (top+5) + ') scale(' + h/40 + ')" d="M0-40l-4 18 2-1-5 13 3-2-5 13h18l-5-13 3 2-5-13 2 1Z"/>'
        }
      }
    }
    return '<g opacity="' + shade + '" fill="currentColor"><path d="' + path + 'V350H0Z" fill="var(--snow)"/>' +
      '<path d="' + path + '" stroke="currentColor" stroke-width="1.6" fill="none"/>' +
      '<path d="' + hatch + '" stroke="currentColor" stroke-width="1" opacity=".72"/>' + forest + '</g>'
  }
  return '<svg viewBox="0 0 760 320" xmlns="http://www.w3.org/2000/svg">' +
    '<circle cx="318" cy="112" r="47" fill="var(--dawn)"/>' +
    ridge([[0,137],[120,82],[190,131],[254,94],[345,151],[395,111],[497,185],[538,166],[760,297]],.48) +
    ridge([[0,111],[49,84],[98,115],[172,40],[207,84],[224,77],[284,146],[297,139],[373,214],[449,165],[488,196],[498,190],[560,237],[760,320]],.86) +
    ridge([[0,143],[45,170],[99,147],[148,189],[173,172],[294,234],[369,248],[505,218],[760,335]],.72) +
    ridge([[0,215],[98,248],[137,243],[275,293],[427,269],[642,334]],.88,true) +
    ridge([[0,249],[100,275],[240,333]],1,true) + '</svg>'
}
export const dataURI = svg => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg)
export function placeholder(id) {
  return dataURI(('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 720" width="480" height="720">' +
    '<rect width="480" height="720" fill="var(--snow)"/><g opacity=".09" transform="translate(-730 -20)">' +
    '<path d="' + contours + '" fill="none" stroke="currentColor"/></g>' +
    '<circle cx="240" cy="254" r="91" fill="var(--snow)" stroke="currentColor" stroke-width="2"/>' +
    icon(id).replace('<svg ', '<svg x="178" y="192" width="124" height="124" ') +
    mountains().replace('<svg ', '<svg y="390" width="800" height="340" ') + '</svg>')
    .replaceAll('var(--snow)', '#f4f1ea').replaceAll('var(--dawn)', '#e8a33d').replaceAll('currentColor','#1c2733'))
}
