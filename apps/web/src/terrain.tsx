import { useEffect, useRef, useState } from 'react'
import type { FarmState, TerrainScene } from './terrain-scene'
import { balanceOf, crops, needsCare, plotLabel, progressOf, stageOf, type Goal } from './goal'

export function Terrain({ plots, selected, onSelect }: {
  plots: (Goal | null)[]
  selected: number
  onSelect: (index: number) => void
}) {
  const host = useRef<HTMLDivElement>(null)
  const scene = useRef<TerrainScene | null>(null)
  const pick = useRef(onSelect)
  const snapshot = useRef<{ states: (FarmState | null)[]; selected: number }>({ states: [], selected })
  const [status, setStatus] = useState<'loading' | '3d' | 'map'>('loading')

  useEffect(() => {
    pick.current = onSelect
  }, [onSelect])

  useEffect(() => {
    const states = plots.map((goal) => goal ? {
      crop: goal.crop,
      progress: progressOf(goal, balanceOf(goal)),
      dry: needsCare(goal),
    } : null)
    snapshot.current = { states, selected }
    scene.current?.setPlots(states, selected)
  }, [plots, selected])

  useEffect(() => {
    const element = host.current
    if (!element) return
    const controller = new AbortController()
    import('./terrain-scene')
      .then(({ createTerrainScene }) => createTerrainScene(element, controller.signal, () => {
        scene.current?.dispose()
        scene.current = null
        setStatus('map')
      }, (index) => pick.current(index)))
      .then((loaded) => {
        if (controller.signal.aborted) {
          loaded.dispose()
          return
        }
        scene.current = loaded
        loaded.setPlots(snapshot.current.states, snapshot.current.selected)
        setStatus('3d')
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          scene.current?.dispose()
          scene.current = null
          setStatus('map')
        }
      })
    return () => {
      controller.abort()
      scene.current?.dispose()
      scene.current = null
    }
  }, [])

  const goal = plots[selected]
  const detail = goal
    ? `${crops[goal.crop]} · ${stageOf(progressOf(goal, balanceOf(goal)))}${needsCare(goal) ? ' · Suelo seco' : ''}`
    : 'Disponible para una meta'

  return (
    <section className="terrain" aria-label="Mapa de tu parcela" data-view={status}>
      <div className="terrain-header">
        <div>
          <span className="eyebrow">Cuenca del Beni</span>
          <h2>Tus parcelas</h2>
        </div>
        <span className="map-mode">{status === '3d' ? 'Vista 3D' : status === 'map' ? 'Vista satelital' : 'Cargando 3D'}</span>
      </div>
      <div className="terrain-background" aria-hidden="true" />
      <div ref={host} className="terrain-canvas" />
      <div className="terrain-footer">
        <div className="map-footer-row">
          <div className="map-caption">
            <span className={goal && needsCare(goal) ? 'plot-key dry' : 'plot-key'} aria-hidden="true" />
            <span><strong>Lote {plotLabel(selected)}</strong><small>{detail}</small></span>
          </div>
          {status === '3d' && (
            <div className="map-controls" aria-label="Controles del mapa">
              <button type="button" aria-label="Acercar mapa" onClick={() => scene.current?.zoom(1)}>+</button>
              <button type="button" aria-label="Alejar mapa" onClick={() => scene.current?.zoom(-1)}>−</button>
              <button type="button" aria-label="Restablecer vista" onClick={() => scene.current?.reset()}>↺</button>
            </div>
          )}
        </div>
        <div className="plot-tabs" aria-label="Seleccionar lote">
          {plots.map((entry, index) => (
            <button type="button" key={index} aria-pressed={selected === index}
              aria-label={`Lote ${plotLabel(index)}, ${entry ? entry.name : 'disponible'}`}
              onClick={() => onSelect(index)}>
              <strong>{plotLabel(index)}</strong><span>{entry ? crops[entry.crop] : 'Libre'}</span>
            </button>
          ))}
        </div>
      </div>
    </section>
  )
}
