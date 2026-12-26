import { parseHashRoute } from '@/app/router'
import './dashboard.css'

// The shared ModulePage has no module-specific selector. Scope the theme
// to the overview route, including direct loads and browser history.
function syncDashboardTheme() {
  const route = parseHashRoute(window.location.hash)
  document.getElementById('root')?.classList.toggle(
    'm2-dashboard',
    route.kind === 'module' && route.moduleId === 'module-2',
  )
}

if (typeof window !== 'undefined') {
  syncDashboardTheme()
  window.addEventListener('hashchange', syncDashboardTheme)
  import.meta.hot?.dispose(() => {
    window.removeEventListener('hashchange', syncDashboardTheme)
    document.getElementById('root')?.classList.remove('m2-dashboard')
  })
}
