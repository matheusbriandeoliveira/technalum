import { lazy, Suspense, useEffect } from 'react'

const HomePage = lazy(() => import('./App.jsx'))
const LegalPage = lazy(() =>
  import('./LegalPages.jsx').then(({ LegalPage: Page }) => ({
    default: Page,
  })),
)
const SolutionsPage = lazy(() => import('./SolutionsPage.jsx'))

export default function PageRoutes({ path }) {
  const currentPath = (path || window.location.pathname).replace(/\/+$/, '') || '/'

  useEffect(() => {
    document.documentElement.classList.add('is-interactive')
  }, [])

  return (
    <Suspense fallback={null}>
      {currentPath === '/' ? (
        <HomePage />
      ) : currentPath === '/solucoes.html' ? (
        <SolutionsPage />
      ) : (
        <LegalPage path={currentPath} />
      )}
    </Suspense>
  )
}
