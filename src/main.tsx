import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './App'
import './views/global.css'
import { CrashScreen } from './views/shared/CrashScreen'
import { ErrorBoundary } from './views/shared/ErrorBoundary'

const root = document.getElementById('root')
if (!root) throw new Error('Elemento #root ausente no index.html')

createRoot(root).render(
  <StrictMode>
    <ErrorBoundary fallback={<CrashScreen onReload={() => location.reload()} />}>
      <App />
    </ErrorBoundary>
  </StrictMode>,
)
