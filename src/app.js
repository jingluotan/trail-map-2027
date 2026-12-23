import { months, clamp, progress, chronological, save, reset, restore, thresholds,
  countdown, nextStep, yearStats, loadNote, saveNote, noteLimit } from './map.js'
import { mountains, placeholder, paper } from './art.js'
import { runCourse } from './descent.js'
import { trailside } from './trailside.js'
import { prepareFireworks } from './fireworks.js'
import { wallpaper } from './wallpaper.js'

const $ = s => document.querySelector(s)
const { board, goals } = await fetch('copy/copy.json').then(r => r.json())
const state = restore(goals)
const sections = new Map()
const showFireworks = prepareFireworks($('.fireworks'))
const imageFor = goal => 'public/img/' + goal.id + '.webp'
const monthNames = months.map((_, i) => new Date(2027, i, 1).toLocaleString('en-US', { month: 'long' }))
let notice

function announce(message) {
  clearTimeout(notice)
  $('#status').textContent = message
  notice = setTimeout(() => { $('#status').textContent = '' }, 3500)
}
function persist() {
  try { save(state) } catch { announce('Storage unavailable. Changes last until you leave this page.') }
}

$('#title').append(board.title.slice(0, -4), document.createElement('em'))
$('#title em').textContent = board.title.slice(-4)
$('#subtitle').textContent = board.subtitle
$('#lede').textContent = board.intro
for (const facts of document.querySelectorAll('.facts')) facts.textContent = board.facts
$('#sofar-title').textContent = board.so_far.title
for (const term of document.querySelectorAll('[data-copy]')) term.textContent = board.so_far[term.dataset.copy]
$('#ridge').innerHTML = mountains()
$('.paper').innerHTML = paper

function addCounter(container, goal) {
  const item = state[goal.id]
  const target = goal.progress.target
  const counter = document.createElement('div')
  counter.className = 'counter'
  counter.innerHTML = '<button aria-label="Subtract one person">−</button>' +
    '<input aria-label="People helped" type="number" inputmode="numeric" min="0" max="' + target + '">' +
    '<button aria-label="Add one person">+</button>'
  const [minus, input, plus] = counter.children
  function count(n) {
    item.count = clamp(Math.round(n), target)
    input.value = item.count
    change(goal)
  }
  minus.onclick = () => count(item.count - 1)
  plus.onclick = () => count(item.count + 1)
  input.onchange = () => count(input.value === '' ? item.count : input.valueAsNumber)
  container.prepend(counter)
}

function mission(goal) {
  const section = $('#mission').content.firstElementChild.cloneNode(true)
  section.id = goal.id
  const item = state[goal.id]
  const title = section.querySelector('h2')
  title.id = goal.id + '-title'
  section.setAttribute('aria-labelledby', title.id)
  for (const part of goal.title.split(/(\S+-\S+)/)) {
    if (!part.includes('-')) title.append(part)
    else {
      const word = document.createElement('span')
      word.className = 'compound'
      word.textContent = part
      title.append(word)
    }
  }
  section.querySelector('.scene').textContent = goal.scene
  section.querySelector('.why .caps').textContent = board.labels.why
  section.querySelector('.why .reason').textContent = goal.why
  section.querySelector('.next .caps').textContent = board.labels.next
  section.querySelector('figcaption').textContent = goal.phrase
  const image = section.querySelector('img')
  image.onerror = () => { image.onerror = null; image.src = placeholder(goal.id) }
  image.src = imageFor(goal)
  const select = section.querySelector('select')
  select.setAttribute('aria-label', 'Target month for ' + goal.title)
  monthNames.forEach((m, i) => select.add(new Option(m + ' 2027', i)))
  select.onchange = () => {
    item.month = Number(select.value)
    reorder(section)
    renderProgress()
    persist()
    announce(goal.title + ' moved to ' + monthNames[item.month])
  }
  const steps = section.querySelector('.steps')
  section.querySelector('progress').setAttribute('aria-label', goal.title + ' progress')
  if (goal.progress) addCounter(steps, goal)
  goal.milestones.forEach((text, i) => {
    const label = document.createElement('label')
    const box = document.createElement('input')
    box.type = 'checkbox'
    if (goal.progress) {
      const at = thresholds(goal)[i]
      box.dataset.at = at
      label.title = 'Check to set the count to ' + at + ', uncheck to set it to ' + (at - 1)
      box.setAttribute('aria-description', label.title)
      box.onchange = () => {
        item.count = box.checked ? at : at - 1
        change(goal)
      }
    } else {
      box.checked = item.checked[i]
      box.onchange = () => { item.checked[i] = box.checked; change(goal) }
    }
    label.append(box, document.createElement('span'))
    label.lastChild.textContent = text
    steps.append(label)
  })
  return section
}

function when(goal, item) {
  const { kind, days } = countdown(goal, item)
  const text = kind === 'ahead' && days === 1 ? board.countdown.ahead_one : board.countdown[kind]
  return { kind, text: text.replace('{n}', days) }
}

function renderProgress() {
  let sum = 0, complete = 0
  for (const goal of goals) {
    const section = sections.get(goal.id)
    const item = state[goal.id]
    const { amount, total, label, fraction, stamp } = progress(goal, item)
    section.querySelector('output').value = label
    section.querySelector('.tracker span').textContent = stamp || (goal.progress ? 'People helped' : 'Milestones')
    const chip = section.querySelector('.when')
    const { kind, text } = when(goal, item)
    chip.textContent = text
    chip.dataset.kind = kind
    section.querySelector('.next .step').textContent = nextStep(goal, item) ?? board.labels.finished
    section.querySelector('.next').classList.toggle('clear', !nextStep(goal, item))
    const meter = section.querySelector('progress')
    meter.max = total
    meter.value = amount
    if (goal.progress) {
      const [minus, input, plus] = section.querySelector('.counter').children
      if (document.activeElement !== input) input.value = amount
      minus.disabled = !amount
      plus.disabled = amount === total
      for (const box of section.querySelectorAll('[data-at]')) box.checked = amount >= Number(box.dataset.at)
    }
    const path = $('[data-for="' + goal.id + '"]')
    if (path) path.style.strokeDashoffset = 1 - fraction
    $('#stops a[href="#' + goal.id + '"]').classList.toggle('done', fraction === 1)
    sum += fraction
    complete += Number(fraction === 1)
  }
  const summary = complete + ' of ' + goals.length + ' goals reached'
  $('#reached').textContent = summary
  $('#total').textContent = summary
  $('.bars').innerHTML = goals.map((_, i) => '<i class="' + (i < complete ? 'lit' : '') + '"></i>').join('')
  const stats = yearStats(goals, state)
  for (const value of document.querySelectorAll('[data-stat]')) {
    const key = value.dataset.stat
    value.textContent = key.endsWith('Total') ? '/ ' + stats[key] : stats[key]
  }
  $('#finish').style.setProperty('--progress', sum / goals.length)
  $('#finish').classList.toggle('complete', complete === goals.length)
  showFireworks(complete)
  const runout = $('[data-for="finish"]')
  if (runout) runout.style.strokeDashoffset = 1 - sum / goals.length
}

function change(goal) {
  const item = state[goal.id]
  item.done = progress(goal, item).fraction === 1 ? item.done ?? Date.now() : null
  renderProgress()
  persist()
}

function arrange() {
  $('#links').replaceChildren()
  $('#stops').replaceChildren()
  const ordered = chronological(goals, state)
  $('.begin').href = '#' + ordered[0].goal.id
  ordered.forEach(({ goal, month }, i) => {
    const section = sections.get(goal.id)
    const number = String(i + 1).padStart(2, '0')
    section.querySelector('.number').textContent = 'Mission ' + number
    section.querySelector('select').value = month
    section.dataset.month = month
    $('#missions').append(section)
    const link = document.createElement('a')
    link.href = '#' + goal.id
    link.textContent = number
    link.setAttribute('aria-label', number + ' · ' + goal.title)
    link.title = goal.title
    $('#stops').append(link)
    const full = link.cloneNode()
    full.textContent = number + '   ' + goal.title
    $('#links').append(full)
  })
}

function reorder(anchor) {
  const oldY = anchor?.getBoundingClientRect().top
  const focus = document.activeElement
  arrange()
  if (anchor) {
    focus.focus({ preventScroll: true })
    window.scrollBy({ top: anchor.getBoundingClientRect().top - oldY, behavior: 'instant' })
  }
  resize()
}

for (const goal of goals) sections.set(goal.id, mission(goal))
arrange()
renderProgress()
const resize = runCourse($('#course'), renderProgress, trailside($('#trailside')))
if (location.hash && sections.has(location.hash.slice(1))) {
  sections.get(location.hash.slice(1)).scrollIntoView({ block: 'center' })
}

const note = $('#note')
note.maxLength = noteLimit
note.placeholder = board.note.placeholder
$('.note label').textContent = board.note.label
note.value = loadNote()
function noteCount() { $('#note-length').textContent = note.value.length + ' / ' + noteLimit }
noteCount()
let noteTimer
note.oninput = () => {
  noteCount()
  try {
    saveNote(note.value)
    $('#note-saved').textContent = board.note.saved
    clearTimeout(noteTimer)
    noteTimer = setTimeout(() => { $('#note-saved').textContent = '' }, 1800)
  } catch { announce('Storage unavailable. Your note lasts until you leave this page.') }
}

function menu(open) {
  $('#menu').hidden = !open
  $('#options').setAttribute('aria-expanded', open)
}
$('#options').onclick = () => menu($('#menu').hidden)
document.addEventListener('click', e => {
  if (!e.target.closest('#options')) menu(false)
})
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && !$('#menu').hidden) { menu(false); $('#options').focus() }
})
$('#reset').onclick = () => {
  const anchor = document.getElementById($('#stops [aria-current]')?.hash.slice(1))
  reset(state, goals)
  reorder(anchor)
  $('#options').focus({ preventScroll: true })
  announce('Original layout restored. Progress kept.')
  persist()
}
for (const saveButton of document.querySelectorAll('.save')) {
  saveButton.onclick = async () => {
    for (const button of document.querySelectorAll('.save')) button.disabled = true
    try {
      await wallpaper(board, goals, structuredClone(state), imageFor, note.value.trim())
      announce('Wallpaper saved · 1170 × 2532')
    } catch {
      announce('Could not save the wallpaper. Please try again.')
    } finally {
      for (const button of document.querySelectorAll('.save')) button.disabled = false
    }
  }
}
