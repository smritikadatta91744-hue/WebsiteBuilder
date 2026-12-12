import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { Provider } from 'react-redux'
import { store } from './redux/store.js'

if (window.location.hostname === '127.0.0.1') {
    window.location.replace(`http://localhost:5173${window.location.pathname}${window.location.search}${window.location.hash}`)
}

createRoot(document.getElementById('root')).render(
 <Provider store={store}>
   <App />
 </Provider>
  
)
