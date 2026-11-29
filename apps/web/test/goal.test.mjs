import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'
import ts from 'typescript'

const source = await readFile(new URL('../src/goal.ts', import.meta.url), 'utf8')
const compiled = ts.transpileModule(source, { compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext } }).outputText
const { parseAmount, stageOf, progressOf, needsCare, readDetails, saveDetails } = await import(
  'data:text/javascript;base64,' + Buffer.from(compiled).toString('base64'),
)

test('los importes mantienen los centavos y rechazan precisión excesiva o valores inválidos', () => {
  for (const [input, expected] of [['3', 300], ['0,01', 1], [' 12.34 ', 1234], ['999999.99', 99999999]]) {
    assert.equal(parseAmount(input), expected)
  }
  for (const input of ['', '0', '-1', '1.001', '1e3', '1000000', 'NaN']) assert.equal(parseAmount(input), null)
})

test('un aporte y un retiro actualizan las etapas en los umbrales exactos', () => {
  const goal = { target: 1000 }
  for (const [balance, stage] of [[0, 'Semilla'], [249, 'Semilla'], [250, 'Brote'], [499, 'Brote'],
    [500, 'Desarrollo'], [999, 'Desarrollo'], [1000, 'Cosecha'], [1500, 'Cosecha'], [300, 'Brote'], [200, 'Semilla']]) {
    assert.equal(stageOf(progressOf(goal, balance)), stage)
  }
  assert.equal(progressOf(goal, 1500), 1)
})

test('el cuidado mensual respeta el final del mes y tres días de margen', () => {
  const goal = { frequency: 'monthly', movements: [{ type: 'deposit', at: new Date(2026, 0, 31, 12).getTime() }] }
  const due = new Date(2026, 2, 3, 12).getTime()
  assert.equal(needsCare(goal, due - 1), false)
  assert.equal(needsCare(goal, due), true)
  assert.equal(needsCare({ ...goal, movements: [{ type: 'deposit', at: null }] }, due), false)
  assert.equal(needsCare({ ...goal, movements: [] }, due), false)
})

test('las preferencias se separan por wallet y lote y toleran datos dañados', () => {
  const saved = Object.getOwnPropertyDescriptor(globalThis, 'localStorage')
  const values = new Map()
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
  } })
  try {
    const details = { name: 'Laptop', crop: 'coffee', frequency: 'weekly' }
    saveDetails('wallet-a', 0, details)
    assert.deepEqual(readDetails('wallet-a', 0), details)
    assert.equal(readDetails('wallet-b', 0).name, 'Meta 01')
    assert.equal(readDetails('wallet-a', 1).name, 'Meta 02')
    for (const invalid of ['{', JSON.stringify({ ...details, crop: 'desconocido' })]) {
      values.set('parcela.devnet.goal.wallet-a.0', invalid)
      assert.equal(readDetails('wallet-a', 0).name, 'Meta 01')
    }
  } finally {
    if (saved) Object.defineProperty(globalThis, 'localStorage', saved)
    else delete globalThis.localStorage
  }
})
