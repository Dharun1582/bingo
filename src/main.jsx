import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

// StrictMode removed intentionally:
// It double-mounts components in dev, which causes Ably to fire presence
// leave/enter events mid-cycle, crashing the lobby render.
createRoot(document.getElementById('root')).render(<App />)
