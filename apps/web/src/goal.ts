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
  at: number | null
  signature: string
}

export type PlotDetails = {
  name: string
  crop: Crop
  frequency: Frequency
}

export type Goal = PlotDetails & {
  target: number
  balance: number
  movements: Movement[]
}

export const plotCount = 6
const day = 86_400_000

export const defaultDetails = (name: string): PlotDetails => ({ name, crop: 'coffee', frequency: 'weekly' })
const detailsKey = (owner: string, index: number) => 'parcela.devnet.goal.' + owner + '.' + index

export function readDetails(owner: string, index: number): PlotDetails {
  try {
    const raw = localStorage.getItem(detailsKey(owner, index))
    if (raw) {
      const details = JSON.parse(raw) as PlotDetails
      if (details && typeof details.name === 'string' && details.name.trim() &&
        Object.hasOwn(crops, details.crop) && Object.hasOwn(frequencies, details.frequency)) return details
    }
  } catch { /* Browser storage may be unavailable. */ }
  return defaultDetails('Meta ' + plotLabel(index))
}

export function saveDetails(owner: string, index: number, details: PlotDetails) {
  try {
    localStorage.setItem(detailsKey(owner, index), JSON.stringify(details))
  } catch { /* The on-chain goal is available independently of this label. */ }
}

export const plotLabel = (index: number) => String(index + 1).padStart(2, '0')

export const balanceOf = (goal: Goal) => goal.balance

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
  if (lastDeposit?.at == null) return false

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
