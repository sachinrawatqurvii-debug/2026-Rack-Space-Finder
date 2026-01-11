import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { CoordsContextProvider } from './components/context/CoordsContext.jsx'

createRoot(document.getElementById('root')).render(
  <CoordsContextProvider>
    <App />
  </CoordsContextProvider>

)
