import * as THREE from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { plotCount, plotLabel, type Crop } from './goal'

type WindowBounds = { west: number; east: number; north: number; south: number }
type Point = [longitude: number, latitude: number]
type Geo = { bounds: WindowBounds; window: WindowBounds; rivers: { segments: Point[][] }[] }
type Plot = { x: number; z: number; width: number; depth: number }

export type FarmState = { crop: Crop; progress: number; dry: boolean }
export type TerrainScene = {
  setPlots: (states: (FarmState | null)[], selected: number) => void
  zoom: (direction: number) => void
  reset: () => void
  dispose: () => void
}

const width = 17
const depth = 11.8
const plots: Plot[] = Array.from({ length: plotCount }, (_, index) => ({
  x: -2.1 + (index % 3) * 3.57,
  z: index < 3 ? -2.27 : 2.27,
  width: 3.19,
  depth: 3.88,
}))

function slab(x: number, z: number, w: number, d: number, thickness: number, y: number, material: THREE.Material) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, thickness, d), material)
  mesh.position.set(x, y, z)
  return mesh
}

function addRivers(scene: THREE.Scene, geo: Geo, project: (lon: number, lat: number) => THREE.Vector3) {
  const water = new THREE.MeshStandardMaterial({ color: 0x79baa8, emissive: 0x39786d, emissiveIntensity: 0.40, roughness: 0.64 })
  let used = false
  for (const river of geo.rivers) {
    for (const segment of river.segments) {
      let run: THREE.Vector3[] = []
      const draw = () => {
        if (run.length < 2) return
        const curve = new THREE.CatmullRomCurve3(run)
        scene.add(new THREE.Mesh(new THREE.TubeGeometry(curve, run.length * 3, 0.032, 5, false), water))
        used = true
      }
      for (const [lon, lat] of segment) {
        const point = project(lon, lat)
        if (Math.abs(point.x) <= width / 2 && Math.abs(point.z) <= depth / 2) run.push(point)
        else {
          draw()
          run = []
        }
      }
      draw()
    }
  }
  if (!used) water.dispose()
}

function disposeTree(root: THREE.Object3D) {
  const geometries = new Set<THREE.BufferGeometry>()
  const materials = new Set<THREE.Material>()
  root.traverse((child) => {
    if (child instanceof THREE.Sprite) {
      child.material.map?.dispose()
      materials.add(child.material)
    }
    if (child instanceof THREE.Mesh || child instanceof THREE.Line) {
      geometries.add(child.geometry)
      const items = Array.isArray(child.material) ? child.material : [child.material]
      for (const item of items) materials.add(item)
      if (child instanceof THREE.InstancedMesh) child.dispose()
    }
  })
  for (const geometry of geometries) geometry.dispose()
  for (const material of materials) material.dispose()
}

function marker(plot: Plot, index: number, selected: boolean) {
  const label = document.createElement('canvas')
  label.width = 112
  label.height = 62
  const context = label.getContext('2d')!
  context.beginPath()
  context.roundRect(2, 2, 108, 58, 14)
  context.fillStyle = selected ? '#d9ed9b' : '#26372a'
  context.fill()
  context.strokeStyle = selected ? '#e2f2ad' : '#8c9d84'
  context.lineWidth = 2
  context.stroke()
  context.fillStyle = selected ? '#172018' : '#e2e7d4'
  context.font = '700 31px sans-serif'
  context.textAlign = 'center'
  context.textBaseline = 'middle'
  context.fillText(plotLabel(index), 56, 32)
  const texture = new THREE.CanvasTexture(label)
  texture.colorSpace = THREE.SRGBColorSpace
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: texture, depthTest: false }))
  sprite.position.set(plot.x - plot.width / 2 + 0.28, 0.43, plot.z + plot.depth / 2 - 0.25)
  sprite.scale.set(0.88, 0.49, 1)
  sprite.renderOrder = 10
  return sprite
}

function plantField(plot: Plot, { crop, progress, dry }: FarmState) {
  const field = new THREE.Group()
  const furrow = new THREE.MeshStandardMaterial({ color: dry ? 0xb08b5b : 0x80593a, roughness: 1 })

  const rows = crop === 'cacao' ? 5 : 7
  const columns = crop === 'cacao' ? 7 : 9
  const rowStep = (plot.depth - 0.5) / rows
  const colStep = (plot.width - 0.54) / columns
  const leavesPer = crop === 'cacao' ? 7 : 6
  const growth = progress < 0.25 ? 0.52 : 0.82 + progress * 0.55
  const count = rows * columns
  const stems = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.57, 0.9, 1, 6), new THREE.MeshStandardMaterial({ color: crop === 'corn' ? 0x779346 : 0x6a4d2f }), count)
  const leafGeometry = new THREE.SphereGeometry(1, 7, 5)
  const leaves = new THREE.InstancedMesh(leafGeometry, new THREE.MeshStandardMaterial({ roughness: 0.72 }), count * leavesPer)
  const fruit = progress >= 0.5
    ? new THREE.InstancedMesh(new THREE.SphereGeometry(1, 7, 5), new THREE.MeshStandardMaterial({
      color: crop === 'coffee' ? (progress >= 1 ? 0xd74828 : 0xdedcad) : crop === 'corn' ? 0xe6b956 : 0xce813e,
    }), count * 2)
    : null
  const dummy = new THREE.Object3D()
  const tint = new THREE.Color()
  const green = new THREE.Color(crop === 'coffee' ? 0x6a9f46 : crop === 'corn' ? 0x82a94c : 0x518449)
  const stressed = new THREE.Color(0xb59b51)
  let index = 0

  for (let row = 0; row < rows; row++) {
    const z = plot.z - (plot.depth - 0.5) / 2 + (row + 0.5) * rowStep
    field.add(slab(plot.x, z, plot.width - 0.28, 0.18, 0.022, 0.204, furrow))
    for (let column = 0; column < columns; column++, index++) {
      const x = plot.x - (plot.width - 0.54) / 2 + (column + 0.5) * colStep
      const localDry = dry && (row + column) % 3 !== 0
      const seed = (row * 19 + column * 13) % 21 / 21
      const size = growth * (0.87 + seed * 0.24)
      const y = 0.224
      const stem = (crop === 'coffee' ? 0.29 : crop === 'corn' ? 0.52 : 0.63) * size
      dummy.position.set(x, y + stem / 2, z)
      dummy.rotation.set(0, 0, 0)
      dummy.scale.set(0.023 * size, stem, 0.023 * size)
      dummy.updateMatrix()
      stems.setMatrixAt(index, dummy.matrix)

      for (let leaf = 0; leaf < leavesPer; leaf++) {
        const angle = leaf * 2.399 + seed * 4
        const spread = (crop === 'corn' ? 0.103 : crop === 'coffee' ? 0.106 : 0.149) * size
        const level = crop === 'corn' ? 0.23 + leaf * 0.12 : 0.76 + leaf * 0.053
        const length = (crop === 'corn' ? 0.205 : crop === 'coffee' ? 0.148 : 0.20) * size
        dummy.position.set(x + Math.cos(angle) * spread, y + stem * level - (localDry ? 0.044 * size : 0), z + Math.sin(angle) * spread)
        dummy.rotation.set(0, -angle, localDry ? -0.62 : crop === 'corn' ? 0.59 : 0.15)
        dummy.scale.set(length, (crop === 'cacao' ? 0.079 : 0.039) * size, (crop === 'corn' ? 0.045 : 0.078) * size)
        dummy.updateMatrix()
        const leafIndex = index * leavesPer + leaf
        leaves.setMatrixAt(leafIndex, dummy.matrix)
        tint.copy(localDry ? stressed : green).multiplyScalar(0.82 + ((leaf + index) % 7) * 0.054)
        leaves.setColorAt(leafIndex, tint)
      }

      if (fruit) {
        for (let i = 0; i < 2; i++) {
          dummy.position.set(x + (i ? 0.08 : -0.07) * size, y + stem * (crop === 'coffee' ? 1.03 : 0.70 + i * 0.12), z)
          dummy.rotation.set(0, 0, i ? 0.35 : -0.35)
          dummy.scale.set(0.042 * size, (crop === 'coffee' ? 0.039 : 0.082) * size, 0.038 * size)
          dummy.updateMatrix()
          fruit.setMatrixAt(index * 2 + i, dummy.matrix)
        }
      }
    }
  }

  field.add(stems, leaves)
  if (fruit) field.add(fruit)

  return field
}

export async function createTerrainScene(
  host: HTMLElement,
  signal: AbortSignal,
  onContextLost: () => void,
  onSelect: (index: number) => void,
): Promise<TerrainScene> {
  const geo = await fetch('/geo/parcela.json', { signal }).then((response) => {
    if (!response.ok) throw new Error('Mapa no disponible.')
    return response.json() as Promise<Geo>
  })
  const texture = await new THREE.TextureLoader().loadAsync('/geo/satelite.jpg')
  if (signal.aborted) {
    texture.dispose()
    throw new Error('Carga cancelada.')
  }
  let renderer: THREE.WebGLRenderer
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' })
  } catch (error) {
    texture.dispose()
    throw error
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.65))
  renderer.outputColorSpace = THREE.SRGBColorSpace
  renderer.toneMapping = THREE.NeutralToneMapping
  renderer.toneMappingExposure = 1.12
  const canvas = renderer.domElement
  canvas.setAttribute('aria-hidden', 'true')
  canvas.addEventListener('webglcontextlost', onContextLost)
  host.appendChild(canvas)

  const { west, east, north, south } = geo.window
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy())
  texture.offset.set((west - geo.bounds.west) / (geo.bounds.east - geo.bounds.west), (south - geo.bounds.south) / (geo.bounds.north - geo.bounds.south))
  texture.repeat.set((east - west) / (geo.bounds.east - geo.bounds.west), (north - south) / (geo.bounds.north - geo.bounds.south))

  const scene = new THREE.Scene()
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(width, depth), new THREE.MeshStandardMaterial({ map: texture, color: 0xa6ae92, roughness: 0.95 }))
  ground.rotateX(-Math.PI / 2)
  ground.position.y = 0.012
  scene.add(ground)
  const strata = [0x283126, 0x413a30, 0x595043]
  for (let index = 0; index < strata.length; index++) {
    scene.add(slab(0, 0, width, depth, 0.17, -0.085 - (strata.length - index - 1) * 0.17,
      new THREE.MeshStandardMaterial({ color: strata[index], roughness: 1 })))
  }
  const path = new THREE.MeshStandardMaterial({ color: 0x65664d, roughness: 0.94 })
  scene.add(slab(1.47, 0, 11.25, 9.43, 0.075, 0.043, path))
  const edge = new THREE.MeshStandardMaterial({ color: 0x7e7b61, roughness: 0.96 })
  scene.add(slab(1.47, 0, 11.29, 0.14, 0.019, 0.09, edge))
  for (const x of [-0.32, 3.25]) scene.add(slab(x, 0, 0.13, 9.48, 0.019, 0.09, edge))

  const project = (lon: number, lat: number) => new THREE.Vector3(
    ((lon - west) / (east - west) - 0.5) * width, 0.033, ((north - lat) / (north - south) - 0.5) * depth,
  )
  addRivers(scene, geo, project)
  scene.add(new THREE.HemisphereLight(0xf5f5da, 0x607053, 1.75))
  const sun = new THREE.DirectionalLight(0xffe5b8, 2.1)
  sun.position.set(-7, 13, -2)
  scene.add(sun)
  const fill = new THREE.DirectionalLight(0xb4dbcd, 0.62)
  fill.position.set(10, 3, 8)
  scene.add(fill)

  const camera = new THREE.OrthographicCamera(-11, 11, 7, -7, 0.1, 100)
  camera.position.set(4.5, 14, 17)
  const controls = new OrbitControls(camera, canvas)
  canvas.style.touchAction = 'pan-y'
  controls.enablePan = false
  controls.enableZoom = false
  controls.minPolarAngle = 0.28
  controls.maxPolarAngle = 1.3
  controls.target.set(0.6, 0, 0.15)
  controls.update()
  controls.saveState()

  const fields: (THREE.Group | undefined)[] = []
  const cached: string[] = []
  const beds: (THREE.Mesh | undefined)[] = []
  const render = () => renderer.render(scene, camera)
  const resize = () => {
    const w = host.clientWidth
    const h = host.clientHeight
    if (!w || !h) return
    const aspect = w / h
    const horizontal = Math.max(aspect < 1.3 ? 21.6 : 20.4, 11.9 * aspect)
    const vertical = horizontal / aspect
    camera.left = -horizontal / 2
    camera.right = horizontal / 2
    camera.top = vertical / 2
    camera.bottom = -vertical / 2
    camera.updateProjectionMatrix()
    renderer.setSize(w, h)
    render()
  }

  const raycaster = new THREE.Raycaster()
  const pointer = new THREE.Vector2()
  let down: { id: number; x: number; y: number } | undefined
  const press = (event: PointerEvent) => { down = { id: event.pointerId, x: event.clientX, y: event.clientY } }
  const release = (event: PointerEvent) => {
    const start = down
    down = undefined
    if (!start || event.pointerId !== start.id || Math.hypot(start.x - event.clientX, start.y - event.clientY) > 7) return
    const rect = canvas.getBoundingClientRect()
    pointer.set((event.clientX - rect.left) / rect.width * 2 - 1, 1 - (event.clientY - rect.top) / rect.height * 2)
    raycaster.setFromCamera(pointer, camera)
    const hit = raycaster.intersectObjects(beds.filter((bed): bed is THREE.Mesh => Boolean(bed)))[0]
    if (hit) onSelect(beds.indexOf(hit.object as THREE.Mesh))
  }
  const cancel = () => { down = undefined }

  canvas.addEventListener('pointerdown', press)
  canvas.addEventListener('pointerup', release)
  canvas.addEventListener('pointercancel', cancel)
  controls.addEventListener('change', render)
  const observer = new ResizeObserver(resize)
  observer.observe(host)
  resize()

  return {
    setPlots(states, selected) {
      for (const [index, plot] of plots.entries()) {
        const state = states[index]
        const active = selected === index
        const key = JSON.stringify([state, active])
        if (key === cached[index]) continue
        cached[index] = key
        const previous = fields[index]
        if (previous) {
          scene.remove(previous)
          disposeTree(previous)
        }
        const field = state ? plantField(plot, state) : new THREE.Group()
        const borderColor = active ? 0xc6e58d : 0x6b7959
        field.add(slab(plot.x, plot.z, plot.width + 0.13, plot.depth + 0.13, 0.067, 0.142,
          new THREE.MeshStandardMaterial({ color: borderColor, emissive: active ? 0x597843 : 0x000000, emissiveIntensity: 0.32 })))
        const bed = slab(plot.x, plot.z, plot.width, plot.depth, 0.05, 0.163,
          new THREE.MeshStandardMaterial({ color: state?.dry ? 0x88694b : state ? 0x564533 : 0x4f553c, roughness: 1 }))
        field.add(bed, marker(plot, index, active))
        fields[index] = field
        beds[index] = bed
        scene.add(field)
      }
      render()
    },
    zoom(direction) {
      camera.zoom = THREE.MathUtils.clamp(camera.zoom + direction * 0.22, 0.78, 1.88)
      camera.updateProjectionMatrix()
      render()
    },
    reset() { controls.reset(); render() },
    dispose() {
      observer.disconnect()
      controls.dispose()
      canvas.removeEventListener('pointerdown', press)
      canvas.removeEventListener('pointerup', release)
      canvas.removeEventListener('pointercancel', cancel)
      canvas.removeEventListener('webglcontextlost', onContextLost)
      canvas.remove()
      disposeTree(scene)
      texture.dispose()
      renderer.dispose()
    },
  }
}
