import { useState } from 'react'
import { formatAmount, parseAmount } from './goal'

const scenarioLabels = { adverse: 'Adverso', base: 'Base', favorable: 'Favorable' } as const
type Scenario = keyof typeof scenarioLabels
type Figures = { sales: number; costs: number }
type Venture = {
  id: string
  name: string
  place: string
  description: string
  use: string
  goal: number
  months: number
  fraction: number
  figures: Record<Scenario, Figures>
}

const ventures: Venture[] = [
  {
    id: 'tostado', name: 'Yungas Tostado', place: 'Caranavi · Café',
    description: 'Compra café verde de pequeños productores y lo comercializa tostado en bolsas para tiendas de barrio.',
    use: 'Comprar café verde y empaques para el primer lote de venta.',
    goal: 1_000, months: 6, fraction: 20,
    figures: { adverse: { sales: 6_500, costs: 6_200 }, base: { sales: 7_800, costs: 6_900 }, favorable: { sales: 8_500, costs: 7_400 } },
  },
  {
    id: 'huerta', name: 'Huerta del Valle', place: 'Cochabamba · Alimentos',
    description: 'Prepara canastas semanales con verduras compradas a productores del valle y las reparte por encargo.',
    use: 'Comprar cajas retornables y financiar la primera ruta de reparto.',
    goal: 2_000, months: 5, fraction: 20,
    figures: { adverse: { sales: 5_850, costs: 5_110 }, base: { sales: 6_300, costs: 4_180 }, favorable: { sales: 6_700, costs: 4_300 } },
  },
  {
    id: 'taller', name: 'Taller Ayni', place: 'El Alto · Manufactura',
    description: 'Convierte excedentes textiles en bolsos y estuches para ferias locales.',
    use: 'Adquirir una máquina de coser usada e insumos para dos tiradas.',
    goal: 3_000, months: 8, fraction: 25,
    figures: { adverse: { sales: 4_000, costs: 3_900 }, base: { sales: 5_900, costs: 4_280 }, favorable: { sales: 6_350, costs: 4_450 } },
  },
]

const wholeBs = new Intl.NumberFormat('es-BO', { maximumFractionDigits: 0 })
const bs = (whole: number) => `Bs ${wholeBs.format(whole)}`
const exactBs = (cents: number) => `Bs ${formatAmount(cents)}`

function scenarioResult(venture: Venture, scenario: Scenario, amount: number) {
  const { sales, costs } = venture.figures[scenario]
  const surplus = sales - costs
  const pool = Math.max(0, surplus) * venture.months * venture.fraction / 100
  const returnCents = Math.round(amount * pool / venture.goal)
  return { surplus, pool, returnCents, returnPercent: (pool / venture.goal - 1) * 100 }
}

export function Ventures() {
  const [selected, setSelected] = useState(0)
  const [scenario, setScenario] = useState<Scenario>('base')
  const [input, setInput] = useState('100')
  const venture = ventures[selected]
  const amount = parseAmount(input)
  const validAmount = amount !== null && amount <= venture.goal * 100
  const result = scenarioResult(venture, scenario, validAmount ? amount : 0)
  const figures = venture.figures[scenario]
  const signedPercent = new Intl.NumberFormat('es-BO', { maximumFractionDigits: 1, signDisplay: 'exceptZero' })
  const difference = result.returnCents - (amount ?? 0)

  return (
    <main className="ventures" id="emprendimientos">
      <header className="venture-intro">
        <span className="eyebrow">Escenarios ilustrativos · Bolivia</span>
        <h1>Emprendimientos</h1>
        <p>Explora negocios ficticios y compara cuánto podrías recuperar si su caja cambia.</p>
      </header>
      <div className="venture-layout">
        <section className="venture-list" aria-label="Elegir un emprendimiento">
          {ventures.map((entry, index) => (
            <button type="button" className="venture-choice" key={entry.id} aria-pressed={index === selected}
              onClick={() => { setSelected(index); setScenario('base') }}>
              <span className={`venture-mark ${entry.id}`} aria-hidden="true"><i /><i /><i /></span>
              <span className="venture-choice-text"><strong>{entry.name}</strong><small>{entry.place}</small></span>
              <span className="venture-goal"><strong>{bs(entry.goal)}</strong><small>Meta</small></span>
            </button>
          ))}
        </section>
        <section className="venture-detail" aria-labelledby="venture-name">
          <div className="venture-description">
            <span className="eyebrow">{venture.place}</span>
            <h2 id="venture-name">{venture.name}</h2>
            <p>{venture.description}</p>
            <p><strong>Uso de fondos</strong> {venture.use}</p>
          </div>
          <div className="venture-simulator">
            <div className="sim-inputs">
              <label>Aporte de ejemplo en Bs
                <input inputMode="decimal" value={input} onChange={(event) => setInput(event.currentTarget.value)}
                  aria-invalid={!validAmount} aria-describedby={!validAmount ? 'venture-amount-error' : undefined} />
              </label>
              <fieldset>
                <legend>Escenario</legend>
                <div className="scenarios">
                  {Object.entries(scenarioLabels).map(([id, label]) => (
                    <button key={id} type="button" aria-pressed={scenario === id}
                      onClick={() => setScenario(id as Scenario)}>{label}</button>
                  ))}
                </div>
              </fieldset>
            </div>
            {!validAmount && <p className="form-error" id="venture-amount-error">Ingresa un monto mayor a cero y de hasta {bs(venture.goal)}.</p>}
            <dl className="business-figures">
              <div><dt>Ventas al mes</dt><dd>{bs(figures.sales)}</dd></div>
              <div><dt>Costos al mes</dt><dd>{bs(figures.costs)}</dd></div>
              <div><dt>Excedente al mes</dt><dd>{bs(result.surplus)}</dd></div>
              <div><dt>Fondo de devolución en {venture.months} meses</dt><dd>{bs(result.pool)}</dd></div>
            </dl>
            <div className="venture-outcome" aria-live="polite">
              <div><span>Devolución estimada</span><strong>{validAmount ? exactBs(result.returnCents) : '—'}</strong></div>
              <div className={result.returnPercent < 0 ? 'loss' : 'gain'}>
                <span>Rendimiento del período</span>
                <strong>{validAmount ? `${signedPercent.format(result.returnPercent)} %` : '—'}</strong>
                {validAmount && <small>{difference < 0 ? 'Pérdida' : 'Variación sobre el aporte'} {exactBs(Math.abs(difference))}</small>}
              </div>
            </div>
            <p className="venture-method">El cálculo asigna el {venture.fraction} % del excedente al fondo de devolución y lo reparte según la proporción aportada. Las cifras y los negocios son ficticios. En una inversión real se puede perder todo el aporte.</p>
          </div>
        </section>
      </div>
    </main>
  )
}
