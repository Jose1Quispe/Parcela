import { useEffect, useRef, useState, type FormEvent } from 'react'
import { PublicKey } from '@solana/web3.js'
import {
  crops, defaultDetails, formatAmount, frequencies, needsCare, parseAmount, plotCount, plotLabel, progressOf,
  readDetails, saveDetails, type Crop, type Frequency, type Movement, type PlotDetails,
} from './goal'
import { checkPending, explorer, instruction, newGoalMint, phantom, readMovements, readPlots, send, tokenLabel, type ChainGoal } from './devnet'
import { Terrain } from './terrain'
import { Ventures } from './ventures'
import { Demo } from './demo'

type Mode = 'goal' | 'deposit' | 'withdraw'
const labels = { goal: 'Nueva meta', deposit: 'Aportar', withdraw: 'Retirar' }
const shortDate = new Intl.DateTimeFormat('es-BO', { day: 'numeric', month: 'short' })
const blankPlots: (ChainGoal | null)[] = Array.from({ length: plotCount }, () => null)

function errorMessage(error: unknown) {
  const message = error instanceof Error ? error.message : String(error)
  if (/user rejected|user declined|4001/i.test(message)) return 'La firma se canceló en Phantom.'
  if (/insufficient funds|insufficient lamports|0x1\b/i.test(message)) return 'Revisa tu saldo de SOL y de tokens de prueba en Devnet.'
  if (/429|403|failed to fetch|fetch failed|rate limit/i.test(message)) return 'El RPC de Devnet no responde. Vuelve a intentar en unos segundos.'
  return message
}

function GoalDialog({ mode, currency, busy, error, save, close }: {
  mode: Mode
  currency: string
  busy: boolean
  error: string
  save: (event: FormEvent<HTMLFormElement>) => void
  close: () => void
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const element = dialog.current
    element?.showModal()
    return () => { if (element?.open) element.close() }
  }, [])

  return (
    <dialog ref={dialog} className="dialog" aria-labelledby="dialog-title" onCancel={(event) => {
      event.preventDefault()
      if (!busy) close()
    }}>
      <form onSubmit={save}>
        <div className="dialog-head">
          <h2 id="dialog-title">{labels[mode]}</h2>
          <button type="button" className="icon-button" aria-label="Cerrar" disabled={busy} onClick={close}>×</button>
        </div>
        {mode === 'goal' && (
          <label>Nombre de la meta
            <input autoFocus required name="name" maxLength={45} placeholder="Mi primera laptop" disabled={busy} />
          </label>
        )}
        <label>{mode === 'goal' ? 'Monto objetivo' : 'Monto'} · {currency}
          <input autoFocus={mode !== 'goal'} required name="amount" inputMode="decimal"
            defaultValue={mode === 'goal' ? '10' : '1'} disabled={busy} />
        </label>
        {mode === 'goal' && (
          <div className="dialog-fields">
            <div className="dialog-choice">
              <label htmlFor="goal-crop">Cultivo</label>
              <select id="goal-crop" name="crop" defaultValue="coffee" disabled={busy}>
                {Object.entries(crops).map(([key, name]) => <option key={key} value={key}>{name}</option>)}
              </select>
            </div>
            <div className="dialog-choice">
              <label htmlFor="goal-frequency">Frecuencia</label>
              <select id="goal-frequency" name="frequency" defaultValue="weekly" disabled={busy}>
                {Object.entries(frequencies).map(([key, name]) => <option key={key} value={key}>{name}</option>)}
              </select>
            </div>
          </div>
        )}
        <p className="dialog-note">Confirma en Phantom. La operación usa tokens de prueba y SOL de Devnet.</p>
        {error && <p role="alert" className="form-error">{error}</p>}
        <button type="submit" className="primary" disabled={busy}>
          {busy ? 'Esperando confirmación…' : mode === 'goal' ? 'Firmar creación de meta' : 'Firmar en Phantom'}
        </button>
      </form>
    </dialog>
  )
}

export function App() {
  const [owner, setOwner] = useState<PublicKey | null>(null)
  const [selected, setSelected] = useState(0)
  const [data, setData] = useState<{ owner: string; plots: (ChainGoal | null)[] }>()
  const [activity, setActivity] = useState<{ address: string; items: Movement[] }>()
  const [mode, setMode] = useState<Mode | null>(null)
  const [section, setSection] = useState<'plots' | 'ventures' | 'demo'>('plots')
  const [reload, setReload] = useState(0)
  const [loading, setLoading] = useState(true)
  const [activityError, setActivityError] = useState(false)
  const [busy, setBusy] = useState(false)
  const submitting = useRef(false)
  const currentOwner = useRef('')
  const [status, setStatus] = useState('')
  const [problem, setProblem] = useState('')
  const [loadError, setLoadError] = useState('')
  const [signature, setSignature] = useState('')
  const [details, setDetails] = useState<Record<string, PlotDetails>>({})

  const ownerId = owner?.toBase58() ?? ''
  const plots = data?.owner === ownerId ? data.plots : blankPlots
  const chain = plots[selected]
  const address = chain?.address.toBase58()
  const chainLoading = loading || data?.owner !== ownerId
  const free = plots.indexOf(null)
  const plotViews = plots.map((plot, index) => {
    if (!plot) return null
    const key = ownerId + '.' + index
    const preference = owner ? details[key] ?? readDetails(ownerId, index) : defaultDetails('Mi primera laptop')
    return { ...preference, target: plot.target, balance: plot.balance,
      movements: activity?.address === plot.address.toBase58() ? activity.items : [] }
  })
  const goal = plotViews[selected]
  const currency = tokenLabel(chain?.mint ?? newGoalMint)

  function useAccount(next: PublicKey | null) {
    const id = next?.toBase58() ?? ''
    if (id === currentOwner.current) return
    currentOwner.current = id
    setOwner(next ? new PublicKey(id) : null)
    setSelected(0)
    setActivity(undefined)
    setMode(null)
    setStatus('')
    setProblem('')
    setSignature('')
    setLoading(true)
  }

  useEffect(() => {
    const provider = phantom()
    if (!provider) return
    let active = true
    const changed = (account?: PublicKey | null) => { if (active) useAccount(account ?? null) }
    const disconnected = () => changed()
    provider.on('accountChanged', changed)
    provider.on('disconnect', disconnected)
    void provider.connect({ onlyIfTrusted: true }).then(({ publicKey }) => changed(publicKey)).catch(() => {})
    return () => {
      active = false
      provider.off('accountChanged', changed)
      provider.off('disconnect', disconnected)
    }
  }, [])

  useEffect(() => {
    let active = true
    setLoading(true)
    setLoadError('')
    void readPlots(owner).then((found) => {
      if (!active) return
      const visible = owner ? found : blankPlots.map((_, index) => found[index] ?? null)
      setData({ owner: ownerId, plots: visible })
    }).catch((error) => { if (active) setLoadError(errorMessage(error)) })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [owner, ownerId, reload])

  useEffect(() => {
    let active = true
    setActivityError(false)
    if (chain) {
      void readMovements(chain).then((items) => {
        if (!active) return
        const goalAddress = chain.address.toBase58()
        setActivity((current) => {
          // Devnet history can trail the balance read after a confirmed transaction.
          const merged = new Map((current?.address === goalAddress ? current.items : [])
            .map((movement) => [movement.signature, movement]))
          for (const movement of items) merged.set(movement.signature, movement)
          return { address: goalAddress, items: [...merged.values()]
            .sort((a, b) => (a.at ?? 0) - (b.at ?? 0)).slice(-8) }
        })
      }).catch(() => { if (active) setActivityError(true) })
    }
    return () => { active = false }
  }, [chain])

  async function connect() {
    const provider = phantom()
    setProblem('')
    if (!provider) {
      setProblem('Abre Parcela en un navegador con Phantom para firmar.')
      return
    }
    try {
      useAccount((await provider.connect()).publicKey)
    } catch (error) { setProblem(errorMessage(error)) }
  }

  async function refresh() {
    if (busy) return
    setProblem('')
    if (owner) {
      setBusy(true)
      try {
        const transaction = await checkPending(owner)
        if (transaction && currentOwner.current === ownerId) {
          setSignature(transaction)
          setStatus('Transacción confirmada en Devnet.')
        }
      } catch (error) {
        if (currentOwner.current === ownerId) setProblem(errorMessage(error))
      } finally { setBusy(false) }
    }
    setReload((value) => value + 1)
  }

  function selectPlot(index: number) {
    if (busy) return
    setSelected(index)
    setProblem('')
    setStatus('')
    setSignature('')
  }

  function open(next: Mode) {
    if (!owner || chainLoading || busy || loadError) return
    setProblem('')
    setMode(next)
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const provider = phantom()
    if (!owner || !provider || !mode || submitting.current) return
    const fields = new FormData(event.currentTarget)
    const cents = parseAmount(String(fields.get('amount') ?? ''))
    if (cents === null) { setProblem('Ingresa un importe mayor a cero con hasta dos decimales.'); return }
    if (mode === 'withdraw' && chain && cents > chain.balance) { setProblem('El retiro supera el saldo de la meta.'); return }
    if (mode === 'goal') {
      const name = String(fields.get('name') ?? '').trim()
      if (!name) { setProblem('Escribe un nombre para tu meta.'); return }
      const preference = { name, crop: fields.get('crop') as Crop, frequency: fields.get('frequency') as Frequency }
      saveDetails(ownerId, selected, preference)
      setDetails((current) => ({ ...current, [ownerId + '.' + selected]: preference }))
    }
    setProblem('')
    submitting.current = true
    setBusy(true)
    try {
      const action = mode === 'goal' ? 'initialize_goal' : mode
      const transaction = await send(owner, provider, instruction(action, owner, selected, cents, chain ?? undefined))
      if (currentOwner.current !== ownerId) return
      setSignature(transaction)
      if (mode !== 'goal' && chain) {
        const goalAddress = chain.address.toBase58()
        const movement: Movement = { type: mode, cents, at: Date.now(), signature: transaction }
        setActivity((current) => ({ address: goalAddress, items: [
          ...(current?.address === goalAddress ? current.items : []), movement,
        ].slice(-8) }))
      }
      setStatus(mode === 'goal' ? 'Meta creada en Devnet.' : mode === 'deposit' ? 'Aporte confirmado en Devnet.' : 'Retiro confirmado en Devnet.')
      setMode(null)
      setReload((value) => value + 1)
    } catch (error) {
      if (currentOwner.current === ownerId) setProblem(errorMessage(error))
    } finally {
      submitting.current = false
      setBusy(false)
    }
  }

  return (
    <div className="shell">
      <header className="site-header">
        <div className="wordmark"><span className="wordmark-mark" aria-hidden="true"><i /><i /><i /></span>Parcela</div>
        <nav className="app-nav" aria-label="Secciones">
          <button type="button" aria-pressed={section === 'plots'} onClick={() => setSection('plots')}>Mis parcelas</button>
          <button type="button" aria-pressed={section === 'ventures'} onClick={() => setSection('ventures')}>Emprendimientos</button>
          <button type="button" aria-pressed={section === 'demo'} onClick={() => setSection('demo')}>Ver demo</button>
        </nav>
        <div className="header-controls">
          <span className="demo-badge"><span aria-hidden="true" /> Devnet</span>
          {owner ? <button type="button" className="new-goal" disabled={busy} onClick={() => {
            void phantom()?.disconnect().then(() => useAccount(null)).catch((error) => setProblem(errorMessage(error)))
          }} title="Desconectar Phantom">{ownerId.slice(0, 4)}…{ownerId.slice(-4)} · Salir</button> :
            <button type="button" className="new-goal" onClick={() => void connect()}>Conectar Phantom</button>}
        </div>
      </header>
      {section === 'demo' ? <Demo /> : section === 'ventures' ? <Ventures /> : <>
      <main className="workspace">
        <Terrain plots={plotViews} selected={selected} onSelect={selectPlot} />
        <aside className="summary" aria-label="Resumen de ahorro" aria-busy={chainLoading || busy}>
          {loading && <p className="chain-note" role="status">Consultando Devnet…</p>}
          {loadError && <p className="form-error" role="alert">{loadError}</p>}
          {!mode && problem && <p className="form-error" role="alert">{problem}</p>}
          {status && <p className="chain-note" role="status">{status} {signature &&
            <a href={explorer('tx', signature)} target="_blank" rel="noreferrer">Ver firma</a>}</p>}
          {goal && chain ? <>
            <div className="goal-heading">
              <span className="eyebrow">{owner ? 'Lote ' + plotLabel(selected) : 'Meta pública · solo lectura'}</span>
              <h1>{goal.name}</h1>
            </div>
            <div className="balance">
              <span className="balance-label">Ahorrado en la bóveda</span>
              <p><strong>{formatAmount(chain.balance)}</strong><span>{currency}</span></p>
            </div>
            <div className="progress">
              <div><strong>{Math.min(100, Math.floor(chain.balance * 100 / goal.target))} %</strong><span>Meta {formatAmount(goal.target)}</span></div>
              <progress value={progressOf(goal, chain.balance)} max={1} aria-label="Avance de la meta" />
              <p>{chain.balance >= goal.target ? 'Meta alcanzada' : 'Faltan ' + formatAmount(goal.target - chain.balance)}</p>
            </div>
            {owner && <div className="actions">
              <button className="primary" type="button" disabled={busy || chainLoading || !!loadError} onClick={() => open('deposit')}>Aportar</button>
              <button className="secondary" type="button" disabled={busy || chainLoading || !!loadError || !chain.balance} onClick={() => open('withdraw')}>Retirar</button>
            </div>}
            <div className="care">
              <div>
                <span className="balance-label">{crops[goal.crop]} · Ritmo {frequencies[goal.frequency].toLowerCase()}</span>
                <strong className={needsCare(goal) ? 'dry-text' : ''}>{needsCare(goal) ? 'Cuidado pendiente' : 'Cultivo saludable'}</strong>
              </div>
              <a href={explorer('address', chain.vault.toBase58())} target="_blank" rel="noreferrer">Ver bóveda</a>
            </div>
            <section className="activity" aria-labelledby="activity-title">
              <h2 id="activity-title">Actividad en Devnet</h2>
              <ul>{goal.movements.slice(-3).reverse().map((movement) => (
                <li key={movement.signature}>
                  <span><a href={explorer('tx', movement.signature)} target="_blank" rel="noreferrer">
                    {movement.type === 'deposit' ? 'Aporte' : 'Retiro'}</a>
                    {movement.at !== null && <time dateTime={new Date(movement.at).toISOString()}>{shortDate.format(movement.at)}</time>}
                  </span>
                  <strong>{movement.type === 'deposit' ? '+' : '−'}{formatAmount(movement.cents)}</strong>
                </li>
              ))}</ul>
              {!goal.movements.length && <p>{activityError ? 'La actividad no está disponible en este momento.' :
                activity?.address === address ? 'Todavía no hay aportes ni retiros.' : 'Cargando actividad…'}</p>}
            </section>
          </> : (
            <div className="goal-heading empty-plot">
              <span className="eyebrow">Lote {plotLabel(selected)}</span>
              <h1>{chainLoading && !loadError ? 'Consultando parcela' : 'Lote disponible'}</h1>
              <p>{owner ? 'Crea una meta y elige qué cultivar aquí.' : 'Conecta Phantom para crear y gestionar tus metas.'}</p>
              {owner && <button type="button" className="primary" disabled={busy || chainLoading || !!loadError}
                onClick={() => open('goal')}>Crear meta en este lote</button>}
            </div>
          )}
          <div className="chain-tools">
            <button type="button" className="text-button" disabled={busy || loading} onClick={() => void refresh()}>Actualizar</button>
            {owner && goal && free >= 0 && <button type="button" className="text-button"
              disabled={busy || chainLoading || !!loadError} onClick={() => { selectPlot(free); open('goal') }}>Nueva meta</button>}
          </div>
        </aside>
      </main>
      <footer className="site-footer">
        <p>Solana Devnet · <a href="https://faucet.solana.com/" target="_blank" rel="noreferrer">SOL de prueba</a> · <a href="https://faucet.circle.com/" target="_blank" rel="noreferrer">USDC de prueba</a></p>
        <details>
          <summary>Créditos del mapa</summary>
          <p>Cartografía de Quri-Ñawi. Imagen <a href="https://cloudless.eox.at">EOxCloudless de EOX IT Services GmbH</a>, contiene datos Copernicus Sentinel modificados 2016. Color y sombreado modificados. <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>. Ríos © <a href="https://www.openstreetmap.org/copyright">colaboradores de OpenStreetMap</a>, ODbL.</p>
        </details>
      </footer>
      </>}
      {mode && <GoalDialog mode={mode} currency={tokenLabel(mode === 'goal' ? newGoalMint : chain?.mint ?? newGoalMint)}
        busy={busy} error={problem} save={(event) => void save(event)} close={() => { setMode(null); setProblem('') }} />}
    </div>
  )
}
