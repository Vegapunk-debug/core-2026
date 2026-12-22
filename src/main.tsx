import './fonts'
import './styles/world.css'
import { createRoot } from 'react-dom/client'
import { App } from './app/App.tsx'

createRoot(document.getElementById('app')!).render(<App />)
