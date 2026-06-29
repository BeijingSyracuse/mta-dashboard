import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'

// Global CSS
const style = document.createElement('style')
style.textContent = `
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  :root {
    --bg: #0d0f14;
    --fg: #e8eaf0;
    --card: #13161e;
    --border: rgba(255,255,255,0.08);
    --muted: #666d80;
    --accent: #378ADD;
    --grid: rgba(255,255,255,0.05);
    --skeleton: #1e2230;
  }

  @media (prefers-color-scheme: light) {
    :root {
      --bg: #f4f5f7;
      --fg: #111318;
      --card: #ffffff;
      --border: rgba(0,0,0,0.09);
      --muted: #8890a0;
      --accent: #185FA5;
      --grid: rgba(0,0,0,0.04);
      --skeleton: #e8eaed;
    }
  }

  body { background: var(--bg); color: var(--fg); }

  button { font-family: 'DM Mono', monospace; }

  @keyframes pulse {
    0%, 100% { opacity: 1; }
    50% { opacity: 0.5; }
  }

  ::-webkit-scrollbar { width: 6px; }
  ::-webkit-scrollbar-track { background: var(--bg); }
  ::-webkit-scrollbar-thumb { background: var(--border); border-radius: 3px; }
`
document.head.appendChild(style)

createRoot(document.getElementById('root')).render(
  <StrictMode><App /></StrictMode>
)
