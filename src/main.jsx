import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './styles/globals.css'
import './styles/layout.css'
import App from './App.jsx'

if (import.meta.env.DEV) {
  window.onerror = (msg, src, line, col, err) => {
    document.body.innerHTML = `
      <div style="padding:20px;color:red;background:white;font-size:14px;word-break:break-all">
        <h2>Error</h2>
        <p>${msg}</p>
        <p>${src} line ${line}</p>
        <pre>${err?.stack || ''}</pre>
      </div>`
  }

  window.onunhandledrejection = (e) => {
    document.body.innerHTML = `
      <div style="padding:20px;color:red;background:white;font-size:14px;word-break:break-all">
        <h2>Promise Error</h2>
        <pre>${e.reason?.stack || e.reason}</pre>
      </div>`
  }
}

createRoot(document.getElementById('root')).render(
  <StrictMode><App /></StrictMode>
)