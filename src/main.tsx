import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import { matchRoute } from './routes'
import './styles.css'

const root = document.getElementById('root')!
const route = matchRoute(location.pathname)
const app = <StrictMode>{route.el}</StrictMode>
document.title = route.title
if (root.firstElementChild) hydrateRoot(root, app)
else createRoot(root).render(app)

// Reloading while a project is open in the modal leaves its own page on screen, with the home page one
// step back in the same history. Going back then has to load that page.
const here = location.pathname
if (here !== '/') addEventListener('popstate', () => { if (location.pathname !== here) location.reload() })
