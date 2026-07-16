import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { ThemeProvider } from './context/ThemeContext.tsx'
import { AddtoCheckoutProvider } from './context/AddtoCheckoutProvider.tsx'
import { ConnectionProvider } from './context/ConnectionContext.tsx'
import { AnnouncementProvider } from './context/AnnouncementContext.tsx'
import { UserProvider } from './context/UserContext.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ThemeProvider>
    <AddtoCheckoutProvider>
    <ConnectionProvider>
      <AnnouncementProvider> 
        <UserProvider>
          <App />
        </UserProvider>
      </AnnouncementProvider>
    </ConnectionProvider>
    </AddtoCheckoutProvider>
    </ThemeProvider>
  </StrictMode>,
)