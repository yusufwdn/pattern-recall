import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App'

/*
  This is the entry point of our React application.

  createRoot tells React "take control of this HTML element".
  We point it at the <div id="root"> in index.html.

  StrictMode is a development helper — it runs each component twice
  to help catch accidental side effects and bugs early.
  It has no effect in the final production build.
*/
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
