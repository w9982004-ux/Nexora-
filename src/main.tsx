import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import { MaintenanceScreen } from './components/ui'
import { readSiteStatus } from './siteStatus.js'
import './styles.css'

const status = readSiteStatus(import.meta.env)

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    {status.maintenance ? <MaintenanceScreen message={status.message} /> : <App />}
  </React.StrictMode>,
)
