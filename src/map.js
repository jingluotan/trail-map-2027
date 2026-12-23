export const months = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ')
export const clamp = (n, max = 1) => Math.max(0, Math.min(n, max))

export function chronological(goals, state) {
  return goals.map(goal => ({ goal, ...state[goal.id] }))
    .sort((a, b) => a.month - b.month || a.position - b.position || a.goal.id.localeCompare(b.goal.id))
}

// The wallpaper has no timeline rail. Space the portrait postcards independently.
export function postcardLayout(goals, state, width, height) {
  const sorted = chronological(goals, state)
  const monthSpacing = .08
  let weight = 0, previous = 0
  for (const item of sorted) {
    weight += 1 + Math.max(0, item.month - previous - 1) * monthSpacing
    item.y = weight
    previous = item.month
  }
  weight += (11 - previous) * monthSpacing
  return sorted.map((item, i) => ({
    ...item, x: width * item.position, y: height * item.y / weight, i
  }))
}

export function segment(a, b) {
  const dy = b.y - a.y
  const bend = (b.i % 2 ? 1 : -1) * Math.min(35, dy * .26)
  return 'M' + a.x + ' ' + a.y + 'C' + (a.x - bend) + ' ' + (a.y + dy * .58) +
    ' ' + (b.x + bend) + ' ' + (b.y - dy * .56) + ' ' + b.x + ' ' + b.y
}

const defaults = { ski: .39, phd: .64, graduate: .31, internship: .62, paper: .215, help100: .54 }
const key = 'trail-map-2027.v1'
export function restore(goals, storage) {
  let saved
  try { saved = JSON.parse((storage ?? localStorage).getItem(key)) } catch { /* Use defaults. */ }
  return Object.fromEntries(goals.map(goal => {
    const s = saved?.[goal.id] ?? {}
    const state = {
      month: Number.isInteger(s.month) && s.month >= 0 && s.month < 12
        ? s.month : Number(goal.month.slice(-2)) - 1,
      position: Number.isFinite(s.position) && clamp(s.position) === s.position
        ? s.position : defaults[goal.id],
      checked: goal.milestones.map((_, i) => s.checked?.[i] === true),
      count: goal.progress && Number.isInteger(s.count) ? clamp(s.count, goal.progress.target) : 0,
      done: Number.isFinite(s.done) && s.done > 0 && s.done < 8.64e15 ? s.done : null
    }
    return [goal.id, state]
  }))
}
export function save(state, storage = localStorage) {
  storage.setItem(key, JSON.stringify(state))
}
export function reset(state, goals) {
  for (const { id, month } of goals) {
    state[id].position = defaults[id]
    state[id].month = Number(month.slice(-2)) - 1
  }
}
export function progress(goal, item) {
  const amount = goal.progress ? item.count : item.checked.filter(Boolean).length
  const total = goal.progress?.target ?? goal.milestones.length
  const label = amount + ' / ' + total + (goal.progress ? ' ' + goal.progress.unit : '')
  const stamp = item.done && amount === total
    ? 'Done, ' + new Date(item.done).toLocaleDateString('en-US', { month: 'short', year: 'numeric' }) : ''
  return { amount, total, label, fraction: amount / total, stamp }
}
