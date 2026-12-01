import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import './index.css'
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {/* BrowserRouter keeps the UI in sync with the address bar through the
        History API. Every Link, useParams, and other router hook must render
        inside it. */}
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
)
