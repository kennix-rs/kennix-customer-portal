import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App'
import { AccountProvider } from './contexts/AccountContext'
import { ToastProvider } from './contexts/ToastContext'
import './index.css'
import './theme.css'

createRoot(document.getElementById('root')!).render(<StrictMode><BrowserRouter><ToastProvider><AccountProvider><App/></AccountProvider></ToastProvider></BrowserRouter></StrictMode>)
