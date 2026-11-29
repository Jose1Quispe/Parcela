import { useEffect, useRef, useState, type FormEvent } from 'react'
import {
  balanceOf, crops, formatAmount, frequencies, initialGoal, needsCare, parseAmount, plotLabel, progressOf, readPlan, savePlan,
  type Crop, type Frequency, type Goal,
} from './goal'
import { Terrain } from './terrain'
import { Ventures } from './ventures'

type DialogMode = 'goal' | 'deposit' | 'withdraw'

const labels: Record<DialogMode, string> = {
  goal: 'Nueva meta',
  deposit: 'Simular aporte',
  withdraw: 'Simular retiro',
}

const shortDate = new Intl.DateTimeFormat('es-BO', { day: 'numeric', month: 'short' })

function GoalDialog({ mode, current, save, onClose }: {
  mode: DialogMode
  current: Goal
  save: (goal: Goal, announcement: string) => void
  onClose: () => void
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    const element = dialog.current
    element?.showModal()
    return () => {
      if (element?.open) element.close()
    }
  }, [])

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const amount = parseAmount(String(form.get('amount') ?? ''))
    if (amount === null) {
      setError('Ingresa un importe mayor a cero con hasta dos decimales.')
      return
    }
    if (mode === 'goal') {
      const name = String(form.get('name') ?? '').trim()
      if (!name) {
        setError('Escribe un nombre para tu meta.')
        return
      }
      save({
        name,
        target: amount,
        crop: form.get('crop') as Crop,
        frequency: form.get('frequency') as Frequency,
        movements: [],
        simulateLate: false,
      }, 'Nueva meta de prueba creada.')
      return
    }
    if (mode === 'withdraw' && amount > balanceOf(current)) {
      setError('El retiro supera el saldo de la meta.')
      return
    }
    const next = {
      ...current,
      movements: [...current.movements, { type: mode, cents: amount, at: Date.now() }],
      simulateLate: mode === 'deposit' ? false : current.simulateLate,
    }
    save(next, mode === 'deposit' ? 'Aporte simulado registrado.' : 'Retiro simulado registrado.')
  }

  return (
    <dialog ref={dialog} className="dialog" aria-labelledby="dialog-title" onCancel={(event) => {
      event.preventDefault()
      onClose()
    }}>
      <form onSubmit={submit}>
        <div className="dialog-head">
          <h2 id="dialog-title">{labels[mode]}</h2>
          <button type="button" className="icon-button" aria-label="Cerrar" onClick={onClose}>×</button>
        </div>
        {mode === 'goal' && (
          <label>Nombre de la meta
            <input autoFocus required name="name" maxLength={45} placeholder="Mi primera laptop" />
          </label>
        )}
        <label>{mode === 'goal' ? 'Monto objetivo en USDC de prueba' : 'Monto en USDC de prueba'}
          <input autoFocus={mode !== 'goal'} required name="amount" inputMode="decimal" defaultValue={mode === 'goal' ? '10' : '1'} />
        </label>
        {mode === 'goal' && (
          <div className="dialog-fields">
            <div className="dialog-choice">
              <label htmlFor="goal-crop">Cultivo</label>
              <select id="goal-crop" name="crop" defaultValue={current.crop}>
                {Object.entries(crops).map(([key, name]) => <option key={key} value={key}>{name}</option>)}
              </select>
            </div>
            <div className="dialog-choice">
              <label htmlFor="goal-frequency">Frecuencia</label>
              <select id="goal-frequency" name="frequency" defaultValue={current.frequency}>
                {Object.entries(frequencies).map(([key, name]) => <option key={key} value={key}>{name}</option>)}
              </select>
            </div>
            <p className="dialog-note">La meta y su actividad se guardan en este navegador.</p>
          </div>
        )}
        {error && <p role="alert" className="form-error">{error}</p>}
        <button type="submit" className="primary">{mode === 'goal' ? 'Crear meta de prueba' : 'Confirmar simulación'}</button>
      </form>
    </dialog>
  )
}

export function App() {
  const [plan, setPlan] = useState(readPlan)
  const [mode, setMode] = useState<DialogMode | null>(null)
  const [section, setSection] = useState<'plots' | 'ventures'>('plots')
  const [announcement, setAnnouncement] = useState('')
  const goal = plan.plots[plan.selected]
  const balance = goal ? balanceOf(goal) : 0
  const progress = goal ? progressOf(goal, balance) : 0
  const dry = goal ? needsCare(goal) : false
  const freePlot = plan.plots.indexOf(null)

  useEffect(() => savePlan(plan), [plan])

  function selectPlot(index: number) {
    setPlan((current) => ({ ...current, selected: index }))
  }

  function setGoal(next: Goal) {
    setPlan((current) => ({
      ...current,
      plots: current.plots.map((plot, index) => index === current.selected ? next : plot),
    }))
  }

  function newGoal() {
    if (freePlot === -1) return
    selectPlot(goal ? freePlot : plan.selected)
    setMode('goal')
  }

  function applyGoal(next: Goal, message: string) {
    setGoal(next)
    setMode(null)
    setAnnouncement(message)
  }

  return (
    <div className="shell">
      <header className="site-header">
        <div className="wordmark"><span className="wordmark-mark" aria-hidden="true"><i /><i /><i /></span>Parcela</div>
        <nav className="app-nav" aria-label="Secciones">
          <button type="button" aria-pressed={section === 'plots'} onClick={() => setSection('plots')}>Mis parcelas</button>
          <button type="button" aria-pressed={section === 'ventures'} onClick={() => setSection('ventures')}>Emprendimientos</button>
        </nav>
        <div className="header-controls">
          <span className="demo-badge"><span aria-hidden="true" /> Simulación</span>
          {section === 'plots' && <button className="new-goal" type="button" disabled={freePlot === -1} onClick={newGoal}>Nueva meta</button>}
        </div>
      </header>
      {section === 'ventures' ? <Ventures /> : <>
      <main className="workspace">
        <Terrain plots={plan.plots} selected={plan.selected} onSelect={selectPlot} />
        <aside className="summary" aria-label="Resumen de ahorro">
          {goal ? <>
          <div className="goal-heading">
            <span className="eyebrow">Lote {plotLabel(plan.selected)} · Meta de ahorro</span>
            <h1>{goal.name}</h1>
          </div>
          <div className="balance">
            <span className="balance-label">Ahorrado</span>
            <p><strong>{formatAmount(balance)}</strong><span>USDC de prueba</span></p>
          </div>
          <div className="progress">
            <div><strong>{Math.min(100, Math.floor(balance * 100 / goal.target))} %</strong><span>Meta {formatAmount(goal.target)}</span></div>
            <progress value={progress} max={1} aria-label="Avance de la meta" />
            <p>{balance >= goal.target ? 'Meta alcanzada' : `Faltan ${formatAmount(goal.target - balance)} USDC de prueba`}</p>
          </div>
          <div className="actions">
            <button className="primary" type="button" onClick={() => setMode('deposit')}><span aria-hidden="true">+</span> Simular aporte</button>
            <button className="secondary" type="button" disabled={balance === 0} onClick={() => setMode('withdraw')}>Simular retiro</button>
          </div>
          <fieldset className="crops">
            <legend>Cultivo</legend>
            <div>
              {Object.entries(crops).map(([crop, label]) => (
                <label key={crop} className="crop-choice">
                  <input type="radio" name="crop" checked={goal.crop === crop} onChange={() => setGoal({ ...goal, crop: crop as Crop })} />
                  <span><i aria-hidden="true" />{label}</span>
                </label>
              ))}
            </div>
          </fieldset>
          <div className="care">
            <div>
              <span className="balance-label">Ritmo {frequencies[goal.frequency].toLowerCase()}</span>
              <strong className={dry ? 'dry-text' : ''}>{dry ? 'Cuidado pendiente' : 'Cultivo saludable'}</strong>
            </div>
            <button className="text-button" type="button" aria-pressed={goal.simulateLate}
              disabled={!goal.movements.some((movement) => movement.type === 'deposit')}
              onClick={() => setGoal({ ...goal, simulateLate: !goal.simulateLate })}>
              {goal.simulateLate ? 'Quitar atraso' : 'Simular atraso'}
            </button>
          </div>
          <section className="activity" aria-labelledby="activity-title">
            <h2 id="activity-title">Actividad</h2>
            <ul>
              {goal.movements.slice(-2).reverse().map((movement, index) => (
                <li key={`${movement.at}-${index}`}>
                  <span>{movement.type === 'deposit' ? 'Aporte' : 'Retiro'} simulado <time dateTime={new Date(movement.at).toISOString()}>{shortDate.format(movement.at)}</time></span>
                  <strong>{movement.type === 'deposit' ? '+' : '−'}{formatAmount(movement.cents)}</strong>
                </li>
              ))}
            </ul>
            {goal.movements.length === 0 && <p>Tu primer aporte aparecerá aquí.</p>}
          </section>
          </> : (
            <div className="goal-heading empty-plot">
              <span className="eyebrow">Lote {plotLabel(plan.selected)}</span>
              <h1>Lote disponible</h1>
              <p>Crea una meta y elige qué cultivar aquí.</p>
              <button type="button" className="primary" onClick={() => setMode('goal')}>Crear meta en este lote</button>
            </div>
          )}
        </aside>
      </main>
      <footer className="site-footer">
        <p>Lotes ilustrativos sobre la cartografía de Quri-Ñawi.</p>
        <details>
          <summary>Créditos del mapa</summary>
          <p>Imagen <a href="https://cloudless.eox.at">EOxCloudless de EOX IT Services GmbH</a>, contiene datos Copernicus Sentinel modificados 2016. Color y sombreado modificados. <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>. Ríos © <a href="https://www.openstreetmap.org/copyright">colaboradores de OpenStreetMap</a>, ODbL.</p>
        </details>
      </footer>
      </>}
      <div className="sr-only" role="status">{announcement}</div>
      {mode && <GoalDialog mode={mode} current={goal ?? initialGoal} save={applyGoal} onClose={() => setMode(null)} />}
    </div>
  )
}
