import { useSyncExternalStore } from 'react'

const subscribe = (callback) => {
  window.addEventListener('resize', callback)
  window.addEventListener('hashchange', callback)
  return () => {
    window.removeEventListener('resize', callback)
    window.removeEventListener('hashchange', callback)
  }
}
const noSubscribe = () => () => {}
export const useHydrated = () => useSyncExternalStore(noSubscribe, () => true, () => false)
export const useViewportWidth = () => useSyncExternalStore(subscribe, () => window.innerWidth, () => 1440)
export const useViewportHeight = () => useSyncExternalStore(subscribe, () => window.innerHeight, () => 900)
export const useLocationHash = () => useSyncExternalStore(subscribe, () => window.location.hash, () => '')

const subscribeMotion = (callback) => {
  const query = window.matchMedia('(prefers-reduced-motion: reduce)')
  query.addEventListener('change', callback)
  return () => query.removeEventListener('change', callback)
}
export const usePrefersReducedMotion = () => useSyncExternalStore(
  subscribeMotion,
  () => window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  () => false,
)
