import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { useSettings } from '@/entities/settings'
import { speak, t } from '@/shared/i18n'
import { failLoader, showLoader } from '@/shared/ui/loader'
import '@/app/styles/index.css'

addEventListener('vite:preloadError', failLoader)

// The language comes first: the rest of the game looks up its names while it loads.
const { language } = useSettings.getState()
if (language === 'en') {
  try {
    speak((await import('@/shared/i18n/en')).default)
    document.documentElement.lang = 'en'
    document.title = 'VietRoam: Footprints of Vietnam'
  } catch (error) {
    console.warn('The English texts could not be loaded', error)
  }
}

showLoader({ label: t('Đang mở Sổ Tay Di Sản…'), share: 0.06 })
const { App } = await import('@/app/App')
createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>)
