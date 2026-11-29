import { useEffect, useRef, useState } from 'react'
import type { FarmState, TerrainScene } from './terrain-scene'
import { crops, stageOf } from './goal'

export function Terrain({ crop, progress, dry }: FarmState) {
  const host = useRef<HTMLDivElement>(null)
  const scene = useRef<TerrainScene | null>(null)
  const farm = useRef<FarmState>({ crop, progress, dry })
  const [status, setStatus] = useState<'loading' | '3d' | 'map'>('loading')

  useEffect(() => {
    farm.current = { crop, progress, dry }
    scene.current?.setFarm(farm.current)
  }, [crop, progress, dry])

  useEffect(() => {
    const element = host.current
    if (!element) return
    const controller = new AbortController()
    import('./terrain-scene')
      .then(({ createTerrainScene }) => createTerrainScene(element, controller.signal, () => {
        scene.current?.dispose()
        scene.current = null
        setStatus('map')
      }))
      .then((loaded) => {
        if (controller.signal.aborted) {
          loaded.dispose()
          return
        }
        scene.current = loaded
        loaded.setFarm(farm.current)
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

  return (
    <section className="terrain" aria-label="Mapa de tu parcela" data-view={status}>
      <div className="terrain-header">
        <div>
          <span className="eyebrow">Cuenca del Beni</span>
          <h2>Tu parcela</h2>
        </div>
        <span className="map-mode">{status === '3d' ? 'Vista 3D' : status === 'map' ? 'Vista satelital' : 'Cargando 3D'}</span>
      </div>
      <div className="terrain-background" aria-hidden="true" />
      <div ref={host} className="terrain-canvas" />
      <div className="terrain-footer">
        <div className="map-caption">
          <span className={dry ? 'plot-key dry' : 'plot-key'} aria-hidden="true" />
          <span><strong>{crops[crop]}</strong><small>{stageOf(progress)}{dry ? ' · Suelo seco' : ''}</small></span>
        </div>
        {status === '3d' && (
          <div className="map-controls" aria-label="Controles del mapa">
            <button type="button" aria-label="Acercar mapa" onClick={() => scene.current?.zoom(1)}>+</button>
            <button type="button" aria-label="Alejar mapa" onClick={() => scene.current?.zoom(-1)}>−</button>
            <button type="button" aria-label="Restablecer vista" onClick={() => scene.current?.reset()}>↺</button>
          </div>
        )}
      </div>
    </section>
  )
}
