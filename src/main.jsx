import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import './index.css'
import PageRoutes from './PageRoutes.jsx'

const root = document.getElementById('root')
const app = (
  <StrictMode>
    <PageRoutes />
  </StrictMode>
)

if (root.hasChildNodes()) {
  hydrateRoot(root, app)
} else {
  createRoot(root).render(app)
}
