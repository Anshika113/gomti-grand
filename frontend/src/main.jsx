import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App'
import { StayProvider } from './lib/stay'

import './styles/tokens.css'
import './styles/components.css'
import './styles/pages.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <StayProvider>
        <App />
      </StayProvider>
    </BrowserRouter>
  </React.StrictMode>
)
