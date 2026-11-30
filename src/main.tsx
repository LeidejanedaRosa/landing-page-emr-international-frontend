import { StrictMode } from 'react'

import { createRoot } from 'react-dom/client'

import App from './App.tsx'
import './index.css'
import { initWebVitals } from './utils/webVitals.ts'

if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => {
    // Sem o service worker o site continua funcionando, só sem cache offline.
    navigator.serviceWorker.register('/sw.js').catch(() => {})
  })
} else if ('serviceWorker' in navigator && !import.meta.env.PROD) {
  navigator.serviceWorker
    .getRegistrations()
    .then(registrations => {
      registrations.forEach(registration => {
        registration.unregister()
      })
    })
    .catch(() => {})
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
)

if ('requestIdleCallback' in window) {
  requestIdleCallback(
    () => {
      initWebVitals({
        debug: import.meta.env.DEV,
      })
    },
    { timeout: 100 }
  )
} else {
  setTimeout(() => {
    initWebVitals({
      debug: import.meta.env.DEV,
    })
  }, 0)
}
