export const crops = {
  coffee: 'Café',
  corn: 'Maíz',
  cacao: 'Cacao',
} as const

export type Crop = keyof typeof crops
export type Frequency = 'weekly' | 'fortnightly' | 'monthly'

export const frequencies: Record<Frequency, string> = {
  weekly: 'Semanal',
  fortnightly: 'Quincenal',
  monthly: 'Mensual',
}

export type Movement = {
  type: 'deposit' | 'withdraw'
  cents: number
  at: number
}

export type Goal = {
  name: string
  target: number
  crop: Crop
  frequency: Frequency
  movements: Movement[]
  simulateLate: boolean
}

const previousStorageKey = 'parcela.goal.v1'
const storageKey = 'parcela.plots.v2'
export const plotCount = 6
const day = 86_400_000

export const initialGoal: Goal = {
  name: 'Mi primera laptop',
  target: 1000,
  crop: 'coffee',
  frequency: 'weekly',
  movements: [{ type: 'deposit', cents: 300, at: Date.now() }],
  simulateLate: false,
}

export type PlotPlan = {
  plots: (Goal | null)[]
  selected: number
}

function isGoal(value: Goal | null | undefined): value is Goal {
  return !!value && typeof value.name === 'string' && !!value.name.trim() && Number.isSafeInteger(value.target) &&
    value.target > 0 && Object.hasOwn(crops, value.crop) && Object.hasOwn(frequencies, value.frequency) &&
    typeof value.simulateLate === 'boolean' && Array.isArray(value.movements) &&
    value.movements.every((m) => m && ['deposit', 'withdraw'].includes(m.type) &&
      Number.isSafeInteger(m.cents) && m.cents > 0 && Number.isFinite(m.at)) &&
    balanceOf(value) >= 0
}

export function readPlan(): PlotPlan {
  let first = initialGoal
  try {
    const saved = localStorage.getItem(storageKey)
    if (saved) {
      const plan: PlotPlan = JSON.parse(saved)
      if (Array.isArray(plan.plots) && plan.plots.length === plotCount &&
        plan.plots.every((plot) => plot === null || isGoal(plot)) &&
        Number.isInteger(plan.selected) && plan.selected >= 0 && plan.selected < plotCount
      ) return plan
    }
    const previous = localStorage.getItem(previousStorageKey)
    if (previous) {
      const goal = JSON.parse(previous) as Goal
      if (isGoal(goal)) first = goal
    }
  } catch {
    // A blocked or damaged demo store falls back to the example.
  }
  return {
    selected: 0,
    plots: [
      first,
      { ...initialGoal, name: 'Viaje a Cochabamba', crop: 'corn', target: 1200, movements: [{ type: 'deposit', cents: 720, at: Date.now() }] },
      null,
      { ...initialGoal, name: 'Materiales de estudio', crop: 'cacao', target: 800, movements: [{ type: 'deposit', cents: 800, at: Date.now() }] },
      null,
      null,
    ],
  }
}

export function savePlan(plan: PlotPlan) {
  try {
    localStorage.setItem(storageKey, JSON.stringify(plan))
  } catch {
    // The demo still works for the current page session.
  }
}

export const plotLabel = (index: number) => String(index + 1).padStart(2, '0')

export function balanceOf(goal: Goal) {
  return goal.movements.reduce((total, m) => total + (m.type === 'deposit' ? m.cents : -m.cents), 0)
}

export function progressOf(goal: Goal, balance: number) {
  return Math.min(balance / goal.target, 1)
}

export function stageOf(progress: number) {
  if (progress >= 1) return 'Cosecha'
  if (progress >= 0.5) return 'Desarrollo'
  if (progress >= 0.25) return 'Brote'
  return 'Semilla'
}

export function needsCare(goal: Goal, now = Date.now()) {
  const lastDeposit = goal.movements.findLast((m) => m.type === 'deposit')
  if (!lastDeposit) return false
  if (goal.simulateLate) return true

  const due = new Date(lastDeposit.at)
  if (goal.frequency === 'monthly') {
    const date = due.getDate()
    due.setDate(1)
    due.setMonth(due.getMonth() + 1)
    const daysInMonth = new Date(due.getFullYear(), due.getMonth() + 1, 0).getDate()
    due.setDate(Math.min(date, daysInMonth))
  } else {
    due.setDate(due.getDate() + (goal.frequency === 'weekly' ? 7 : 14))
  }
  return now >= due.getTime() + 3 * day
}

export function parseAmount(input: string) {
  const match = input.trim().match(/^(\d{1,6})(?:[.,](\d{1,2}))?$/)
  if (!match) return null
  const cents = Number(match[1]) * 100 + Number((match[2] ?? '').padEnd(2, '0'))
  return cents > 0 ? cents : null
}

const amountFormat = new Intl.NumberFormat('es-BO', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

export const formatAmount = (cents: number) => amountFormat.format(cents / 100)
