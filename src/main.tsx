import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './App'
import './views/tokens.css'
import './views/global.css'

const root = document.getElementById('root')
if (!root) throw new Error('Elemento #root ausente no index.html')

createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
