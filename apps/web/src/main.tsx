import { createRoot } from 'react-dom/client'

const root = document.getElementById('root')

if (!root) {
  throw new Error('Falta el elemento raíz de Parcela.')
}

createRoot(root).render(
  <main>
    <h1>Parcela</h1>
  </main>,
)
