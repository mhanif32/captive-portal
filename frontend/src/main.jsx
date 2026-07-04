import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom' // Importing the core router framework
import './index.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    {/* Enclosing the entire application inside BrowserRouter to activate URL path tracking */}
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
)