// Positions are percentages of the gate. Each engraving has its own
// silhouette, built from tapering rays, ink dots and four-point stars.
const shells = [
  { x: 25, y: -32, width: 30, rays: 21, bend: 9 },
  { x: 77, y: -30, width: 31, rays: 26, bend: -5 },
  { x: 51, y: -41, width: 35, rays: 30, bend: 3 },
  { x: 4, y: -15, width: 22, rays: 17, bend: -13 },
  { x: 96, y: -16, width: 23, rays: 18, bend: 12 }
]

export function displayFor(goals) {
  return { count: 3 + Math.floor(goals / 3), size: .73 + .045 * goals }
}

function engraving({ x, y, width, rays, bend }, index) {
  let trails = '', sparks = ''
  for (let i = 0; i < rays; i++) {
    const angle = i * 360 / rays + Math.sin(i * 13) * 2
    const length = Math.round(68 + 13 * Math.cos(i * 7) + (i % 2) * 10)
    const curve = bend + 4 * Math.sin(i)
    const color = ['#ba701a', '#fffdf3', '#e29a29', '#24394c', '#e9a838'][i % 5]
    const group = '<g transform="rotate(' + angle + ')" fill="' + color + '">'
    trails += group + '<path d="M0 -10Q' + curve + ' -34 1.6 -' + length +
      'Q' + (curve - 5) + ' -37 0 -10"/><path d="M-3 -23L-6 -' + (length - 10) +
      '" stroke="currentColor" stroke-width=".8" stroke-dasharray="1 5"/></g>'
    sparks += group + '<circle cy="-' + (length + 5) + '" r="' + (i % 2 ? 2.1 : 2.8) + '"/>' +
      (i % 3 ? '<circle cx="5" cy="-' + (length - 9) + '" r="1.6"/>' :
        '<path transform="translate(0 -' + (length + 5) + ')" d="M0-9 2-2 7 0 2 2 0 9-2 2-7 0-2-2Z"/>') + '</g>'
  }
  return '<svg viewBox="-106 -106 212 212" style="left:' + x + '%;top:' + y +
    '%;width:calc(' + width + '% * var(--size));--delay:' + index * 155 + 'ms">' +
    '<g class="trails">' + trails + '</g><g class="sparks">' + sparks + '</g>' +
    '<path fill="#fffdf5" d="M0-22 4-6 17 0 5 5 0 23-4 5-19 0-4-4Z"/></svg>'
}

export function prepareFireworks(container) {
  container.innerHTML = shells.map(engraving).join('')
  return goals => {
    const { count, size } = displayFor(goals)
    container.style.setProperty('--size', size)
    Array.from(container.children).forEach((shell, i) => {
      shell.classList.toggle('extra', i >= count)
    })
  }
}
