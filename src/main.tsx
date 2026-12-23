import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { LanguageProvider } from './context/LanguageContext.tsx'
import { LocationProvider } from './context/LocationContext.tsx'
import { HomeSelectionProvider } from './context/HomeSelectionContext.tsx'
import { NavigationProvider } from './context/NavigationContext.tsx'
import { registerOfflineWorker } from './offline.ts'

registerOfflineWorker()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <LanguageProvider>
      <LocationProvider>
        <NavigationProvider>
          <HomeSelectionProvider>
            <App />
          </HomeSelectionProvider>
        </NavigationProvider>
      </LocationProvider>
    </LanguageProvider>
  </StrictMode>,
)
