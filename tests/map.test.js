import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { restore, save, reset, chronological, postcardLayout, progress } from '../src/map.js'
import { pose, leg, tracks, crossed } from '../src/descent.js'
import { displayFor } from '../src/fireworks.js'

const { goals } = JSON.parse(readFileSync(new URL('../copy/copy.json', import.meta.url)))
const read = data => restore(goals, { getItem: () => JSON.stringify(data) })
const ids = items => items.map(g => g.goal.id)
const standard = ['ski', 'phd', 'graduate', 'internship', 'paper', 'help100']

test('default order and month edits with stable ties in the story and export', () => {
  const state = read({})
  assert.deepEqual(ids(chronological(goals, state)), standard)
  state.ski.month = 8
  state.ski.position = state.paper.position
  const expected = ['phd', 'graduate', 'internship', 'paper', 'ski', 'help100']
  assert.deepEqual(ids(chronological(goals, state)), expected)
  assert.deepEqual(ids(chronological([...goals].reverse(), state)), expected)
  assert.deepEqual(ids(postcardLayout(goals, state, 840, 1415)), expected)
  state.ski.position = 0
  assert.equal(ids(chronological(goals, state))[3], 'ski')
})

test('six coincident goals keep separate wallpaper postcards', () => {
  const state = read({})
  for (let month = 0; month < 12; month++) {
    for (const item of Object.values(state)) item.month = month
    const cards = postcardLayout(goals, state, 840, 1415)
    assert.ok(cards.every((card, i) => !i || card.y - cards[i-1].y > 182))
  }
})

test('v1 data round-trips and layout reset preserves progress and dates', () => {
  const state = read({
    ski: { month: 6, position: .1, checked: [true, true, true, true], done: Date.now() },
    help100: { count: 42 }
  })
  const storage = new Map()
  save(state, { setItem: (k, v) => storage.set(k, v) })
  assert.ok(storage.has('trail-map-2027.v1'))
  const restored = restore(goals, { getItem: k => storage.get(k) })
  assert.deepEqual(restored, state)
  reset(restored, goals)
  assert.equal(restored.ski.month, 1)
  assert.equal(restored.ski.position, read({}).ski.position)
  assert.equal(restored.ski.done, state.ski.done)
  assert.equal(progress(goals.find(g => g.id === 'help100'), restored.help100).fraction, .42)
  assert.equal(progress(goals.find(g => g.id === 'ski'), restored.ski).fraction, 1)
})

test('unavailable, malformed and out-of-range saved data', () => {
  assert.deepEqual(restore(goals, { getItem: () => '{' }), read({}))
  assert.deepEqual(restore(goals, { getItem() { throw Error() } }), read({}))
  const state = read({
    phd: { month: -7, position: 'left', checked: [1, false, null, true], done: 'invalid' },
    help100: { count: 101 }
  })
  assert.equal(state.help100.count, 100)
  assert.equal(read({ help100: { count: -1 } }).help100.count, 0)
  assert.equal(state.phd.month, 2)
  assert.equal(state.phd.position, read({}).phd.position)
  assert.deepEqual(state.phd.checked, [false, false, false, true])
  assert.equal(state.phd.done, null)
})

const legs = [
  leg({x: 200, y: 0, exit: 0}, {x: 350, y: 500, enter: 180}),
  leg({x: 350, y: 500, exit: 840}, {x: 40, y: 1500, enter: 1160})
]

test('tracked skier holds at the stop, turns smoothly and reverses on the same path', () => {
  assert.deepEqual(pose(legs, 500), {x: 350, y: 500, lean: 0, spray: 0})
  assert.deepEqual(pose(legs, 540), pose(legs, 500))
  const samples = Array.from({ length: 151 }, (_, i) => pose(legs, i * 10))
  for (let i = 150; i >= 0; i--) {
    const here = pose(legs, i * 10)
    assert.deepEqual(here, samples[i])
    assert.ok(!i || here.y >= samples[i - 1].y)
    if (here.y >= 180 && here.y <= 840) assert.equal(here.x, 350)
  }
  assert.ok(samples[100].lean > 0)
  assert.ok(samples.some(s => s.lean < 0))
})

test('reduced motion snaps to stops with no banking or snow', () => {
  for (let i = 0; i <= 1600; i++) {
    const sample = pose(legs, i, true)
    assert.ok([0, 500, 1500].includes(sample.y))
    assert.equal(sample.lean, 0)
    assert.equal(sample.spray, 0)
  }
})

test('ski tracks stay paired across mission joins and bank around the centerline', () => {
  const gap = 22
  const [left, right] = tracks(legs[1], gap)
  assert.ok(left.startsWith('M339 500V840'))
  assert.ok(right.startsWith('M361 500V840'))
  assert.ok(left.endsWith('29.00 1160.00V1500'))
  assert.ok(right.endsWith('51.00 1160.00V1500'))
  const points = d => d.split('L').slice(1).map(pair => pair.split('V')[0].split(' ').map(Number))
  const a = points(left), b = points(right)
  for (const [i, [x, y]] of a.entries()) {
    const [u, v] = b[i]
    assert.ok(Math.abs(Math.hypot(x - u, y - v) - gap) < .02)
    assert.ok(x < u)
  }
})

test('both tracks straighten before the gate and the skier brakes beyond the line', () => {
  const stop = {id:'finish', x:195, enter:1850, line:2010, y:2060, scrollEnd:1990}
  const run = [leg({x:39, y:1500, exit:1720}, stop)]
  const [left, right] = tracks(run[0], 10)
  assert.ok(left.endsWith('190.00 1850.00V2060'))
  assert.ok(right.endsWith('200.00 1850.00V2060'))
  const samples = Array.from({length:491}, (_, i) => pose(run, 1500 + i))
  for (const [i, p] of samples.entries()) {
    if (p.y >= stop.enter) assert.equal(p.x, stop.x)
    if (p.y >= stop.enter && p.y <= stop.line) assert.equal(p.lean, 0)
    if (i) assert.ok(p.y >= samples[i - 1].y)
  }
  assert.ok(samples.some(p => p.y > stop.line && p.lean > 20 && p.spray > .9))
  const parked = {x:195, y:2060, lean:0, spray:0}
  assert.deepEqual(samples.at(-1), parked)
  assert.deepEqual(pose(run, stop.scrollEnd, true), parked)
  for (let i = 490; i >= 0; i--) assert.deepEqual(pose(run, 1500 + i), samples[i])
})

test('a fresh descent replays the show while bounce at the stripe does not', () => {
  let active = false
  const sequence = [-25, -1, 0, 2, -1, 1, -6, 8, -15, 0]
  assert.deepEqual(sequence.map(distance => active = crossed(active, distance)),
    [false, false, true, true, true, true, true, true, false, true])
})

test('the firework display grows with each completed goal', () => {
  const levels = Array.from({length:7}, (_, n) => displayFor(n))
  assert.deepEqual(levels.map(level => level.count), [3, 3, 3, 4, 4, 4, 5])
  assert.ok(levels.every((level, i) => !i || level.size > levels[i - 1].size))
  assert.equal(levels.at(-1).size, 1)
})
