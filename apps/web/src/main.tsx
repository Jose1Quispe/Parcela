import { createRoot } from 'react-dom/client'
import { App } from './app'
import './styles.css'

const root = document.getElementById('root')

if (!root) {
  throw new Error('Falta el elemento raíz de Parcela.')
}

createRoot(root).render(<App />)
