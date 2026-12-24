import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
// Atkinson Hyperlegible keeps look-alike characters apart, such as 1, l and I or 0 and O.
import '@fontsource-variable/atkinson-hyperlegible-next'
import '@fontsource-variable/atkinson-hyperlegible-mono'
import './index.css'
import App from './App.jsx'
import { keepOffline } from './lib/install.js'

if (import.meta.env.PROD) keepOffline()

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
