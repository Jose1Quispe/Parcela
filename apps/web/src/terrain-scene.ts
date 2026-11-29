import * as THREE from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import type { Crop } from './goal'

type WindowBounds = { west: number; east: number; north: number; south: number }
type Point = [longitude: number, latitude: number]

type Geo = {
  bounds: WindowBounds & { width: number; height: number }
  window: WindowBounds
  rivers: { name: string; segments: Point[][] }[]
}

export type FarmState = { crop: Crop; progress: number; dry: boolean }

export type TerrainScene = {
  setFarm: (state: FarmState) => void
  zoom: (direction: number) => void
  reset: () => void
  dispose: () => void
}

const width = 15
const depth = 11.8
const bottom = -0.74
const plot = { x: 3.75, z: 1.95, width: 4, depth: 3.15 }
const cameraPosition = new THREE.Vector3(10, 10.8, 15)

function sampleDem(data: DataView, bounds: Geo['bounds'], lon: number, lat: number) {
  const col = THREE.MathUtils.clamp((lon - bounds.west) / (bounds.east - bounds.west) * bounds.width - 0.5, 0, bounds.width - 1.001)
  const row = THREE.MathUtils.clamp((bounds.north - lat) / (bounds.north - bounds.south) * bounds.height - 0.5, 0, bounds.height - 1.001)
  const x = Math.floor(col)
  const y = Math.floor(row)
  const value = (i: number, j: number) => data.getUint16((j * bounds.width + i) * 2, true)
  const north = THREE.MathUtils.lerp(value(x, y), value(x + 1, y), col - x)
  const south = THREE.MathUtils.lerp(value(x, y + 1), value(x + 1, y + 1), col - x)
  return (THREE.MathUtils.lerp(north, south, row - y) - 410) * 0.00083
}

function patch(
  height: (x: number, z: number) => number,
  x: number,
  z: number,
  w: number,
  d: number,
  lift: number,
  cols: number,
  rows: number,
) {
  const plane = new THREE.PlaneGeometry(w, d, cols, rows)
  plane.rotateX(-Math.PI / 2)
  plane.translate(x, 0, z)
  const positions = plane.attributes.position
  for (let i = 0; i < positions.count; i++) {
    positions.setY(i, height(positions.getX(i), positions.getZ(i)) + lift)
  }
  plane.computeVertexNormals()
  return plane
}

function terrainWalls(height: (x: number, z: number) => number) {
  const positions: number[] = []
  const colors: number[] = []
  const shades = [0x2a291d, 0x342a20, 0x493626, 0x5b432e].map((hex) => new THREE.Color(hex))
  const corners = [[-width / 2, -depth / 2], [width / 2, -depth / 2], [width / 2, depth / 2], [-width / 2, depth / 2]]

  for (let side = 0; side < 4; side++) {
    const [x, z] = corners[side]
    const [endX, endZ] = corners[(side + 1) % 4]
    for (let i = 0; i < 96; i++) {
      const a = i / 96
      const b = (i + 1) / 96
      const x1 = THREE.MathUtils.lerp(x, endX, a)
      const x2 = THREE.MathUtils.lerp(x, endX, b)
      const z1 = THREE.MathUtils.lerp(z, endZ, a)
      const z2 = THREE.MathUtils.lerp(z, endZ, b)
      for (let band = 0; band < shades.length; band++) {
        const low = band / shades.length
        const high = (band + 1) / shades.length
        const y1 = height(x1, z1)
        const y2 = height(x2, z2)
        const lo1 = THREE.MathUtils.lerp(bottom, y1, low)
        const hi1 = THREE.MathUtils.lerp(bottom, y1, high)
        const lo2 = THREE.MathUtils.lerp(bottom, y2, low)
        const hi2 = THREE.MathUtils.lerp(bottom, y2, high)
        positions.push(x1, hi1, z1, x2, hi2, z2, x1, lo1, z1, x2, hi2, z2, x2, lo2, z2, x1, lo1, z1)
        const shade = shades[band]
        for (let vertex = 0; vertex < 6; vertex++) colors.push(shade.r, shade.g, shade.b)
      }
    }
  }
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3))
  geometry.computeVertexNormals()
  return new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: 1 }))
}

function addRivers(scene: THREE.Scene, geo: Geo, project: (lon: number, lat: number) => THREE.Vector3) {
  const water = new THREE.MeshStandardMaterial({ color: 0x73c7af, emissive: 0x2a7768, emissiveIntensity: 0.68, roughness: 0.48 })
  let used = false
  for (const river of geo.rivers) {
    for (const segment of river.segments) {
      let run: THREE.Vector3[] = []
      function draw() {
        if (run.length < 2) return
        const curve = new THREE.CatmullRomCurve3(run)
        scene.add(new THREE.Mesh(new THREE.TubeGeometry(curve, run.length * 3, 0.025, 5, false), water))
        used = true
      }
      for (const [lon, lat] of segment) {
        const p = project(lon, lat)
        if (Math.abs(p.x) <= width / 2 && Math.abs(p.z) <= depth / 2) run.push(p)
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
    if (!(child instanceof THREE.Mesh) && !(child instanceof THREE.Line)) return
    geometries.add(child.geometry)
    const items = Array.isArray(child.material) ? child.material : [child.material]
    for (const item of items) materials.add(item)
    if (child instanceof THREE.InstancedMesh) child.dispose()
  })
  for (const geometry of geometries) geometry.dispose()
  for (const material of materials) material.dispose()
}

function plantField(height: (x: number, z: number) => number, { crop, progress, dry }: FarmState) {
  const field = new THREE.Group()
  const soil = new THREE.MeshStandardMaterial({ color: dry ? 0x94704c : 0x58402c, roughness: 1 })
  const furrow = new THREE.MeshStandardMaterial({ color: dry ? 0xb08b5b : 0x80593a, roughness: 1 })
  field.add(new THREE.Mesh(patch(height, plot.x, plot.z, plot.width, plot.depth, 0.045, 44, 34), soil))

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
    field.add(new THREE.Mesh(patch(height, plot.x, z, plot.width - 0.26, 0.19, 0.066, 40, 2), furrow))
    for (let column = 0; column < columns; column++, index++) {
      const x = plot.x - (plot.width - 0.54) / 2 + (column + 0.5) * colStep
      const localDry = dry && (row + column) % 3 !== 0
      const seed = (row * 19 + column * 13) % 21 / 21
      const size = growth * (0.87 + seed * 0.24)
      const y = height(x, z) + 0.065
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

  const outline: THREE.Vector3[] = []
  const left = plot.x - plot.width / 2
  const right = plot.x + plot.width / 2
  const top = plot.z - plot.depth / 2
  const bottom = plot.z + plot.depth / 2
  const corners = [[left, top], [right, top], [right, bottom], [left, bottom], [left, top]]
  for (let side = 0; side < 4; side++) {
    for (let step = 0; step < 20; step++) {
      const x = THREE.MathUtils.lerp(corners[side][0], corners[side + 1][0], step / 20)
      const z = THREE.MathUtils.lerp(corners[side][1], corners[side + 1][1], step / 20)
      outline.push(new THREE.Vector3(x, height(x, z) + 0.104, z))
    }
  }
  outline.push(outline[0])
  const border = new THREE.Line(new THREE.BufferGeometry().setFromPoints(outline), new THREE.LineDashedMaterial({
    color: dry ? 0xf0be7b : 0xd7ed9a, dashSize: 0.105, gapSize: 0.06,
  }))
  border.computeLineDistances()
  field.add(border)
  return field
}

export async function createTerrainScene(
  host: HTMLElement,
  signal: AbortSignal,
  onContextLost: () => void,
): Promise<TerrainScene> {
  const [geo, relief] = await Promise.all([
    fetch('/geo/parcela.json', { signal }).then((r) => {
      if (!r.ok) throw new Error('Mapa no disponible.')
      return r.json() as Promise<Geo>
    }),
    fetch('/geo/relieve.bin', { signal }).then((r) => {
      if (!r.ok) throw new Error('Relieve no disponible.')
      return r.arrayBuffer()
    }),
  ])
  const texture = await new THREE.TextureLoader().loadAsync('/geo/satelite.jpg')
  if (signal.aborted || relief.byteLength !== geo.bounds.width * geo.bounds.height * 2) {
    texture.dispose()
    throw new Error('Relieve inválido o carga cancelada.')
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
  renderer.toneMappingExposure = 1.22
  renderer.domElement.setAttribute('aria-hidden', 'true')
  renderer.domElement.addEventListener('webglcontextlost', onContextLost)
  host.appendChild(renderer.domElement)

  const data = new DataView(relief)
  const { west, east, north, south } = geo.window
  const height = (x: number, z: number) => sampleDem(data, geo.bounds,
    THREE.MathUtils.lerp(west, east, x / width + 0.5),
    THREE.MathUtils.lerp(north, south, z / depth + 0.5),
  )
  const project = (lon: number, lat: number) => {
    const x = ((lon - west) / (east - west) - 0.5) * width
    const z = ((north - lat) / (north - south) - 0.5) * depth
    return new THREE.Vector3(x, height(x, z) + 0.095, z)
  }
  const terrain = patch(height, 0, 0, width, depth, 0, 128, 106)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy())
  texture.offset.set((west - geo.bounds.west) / (geo.bounds.east - geo.bounds.west), (south - geo.bounds.south) / (geo.bounds.north - geo.bounds.south))
  texture.repeat.set((east - west) / (geo.bounds.east - geo.bounds.west), (north - south) / (geo.bounds.north - geo.bounds.south))

  const scene = new THREE.Scene()
  scene.add(new THREE.Mesh(terrain, new THREE.MeshStandardMaterial({ map: texture, roughness: 0.94 })))
  scene.add(terrainWalls(height))
  addRivers(scene, geo, project)
  scene.add(new THREE.HemisphereLight(0xf6f0d9, 0x71805a, 2.0))
  const sun = new THREE.DirectionalLight(0xffe2b1, 2.45)
  sun.position.set(-8, 12, -1)
  scene.add(sun)
  const fill = new THREE.DirectionalLight(0xb3d6c5, 0.75)
  fill.position.set(8, 3, 7)
  scene.add(fill)

  const camera = new THREE.OrthographicCamera(-11, 11, 7, -7, 0.1, 100)
  camera.position.copy(cameraPosition)
  const controls = new OrbitControls(camera, renderer.domElement)
  renderer.domElement.style.touchAction = 'pan-y'
  controls.enablePan = false
  controls.enableZoom = false
  controls.minPolarAngle = 0.16
  controls.maxPolarAngle = 1.40
  controls.target.set(0.15, 0.04, 0.4)
  controls.update()
  controls.saveState()
  let field: THREE.Group | undefined

  const render = () => renderer.render(scene, camera)
  const resize = () => {
    const w = host.clientWidth
    const h = host.clientHeight
    if (!w || !h) return
    const aspect = w / h
    const horizontal = Math.max(aspect < 1.3 ? 20.6 : 18.2, 12.0 * aspect)
    const vertical = horizontal / aspect
    camera.left = -horizontal / 2
    camera.right = horizontal / 2
    camera.top = vertical / 2
    camera.bottom = -vertical / 2
    camera.updateProjectionMatrix()
    renderer.setSize(w, h)
    render()
  }
  controls.addEventListener('change', render)
  const observer = new ResizeObserver(resize)
  observer.observe(host)
  resize()

  return {
    setFarm(state) {
      if (field) {
        scene.remove(field)
        disposeTree(field)
      }
      field = plantField(height, state)
      scene.add(field)
      render()
    },
    zoom(direction) {
      camera.zoom = THREE.MathUtils.clamp(camera.zoom + direction * 0.22, 0.78, 1.88)
      camera.updateProjectionMatrix()
      render()
    },
    reset() {
      controls.reset()
      render()
    },
    dispose() {
      observer.disconnect()
      controls.dispose()
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost)
      renderer.domElement.remove()
      disposeTree(scene)
      texture.dispose()
      renderer.dispose()
    },
  }
}
