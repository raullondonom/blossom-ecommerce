import { CART_KEY, loadCart } from './cartStorage'
import { cartReplaced } from './cartSlice'
import type { AppStore } from './index'
import { SESSION_KEY } from './sessionStorage'

/** Follows what the other tabs save. A login or logout restarts the page, so nothing of the previous account stays. */
export function followOtherTabs(store: AppStore, restart = () => window.location.reload()) {
  const restartWhenIdle = () => {
    if (store.getState().cart.status !== 'loading') return restart()
    // A reload now would lose the answer to the purchase that is being sent
    const stop = store.subscribe(() => {
      if (store.getState().cart.status === 'loading') return
      stop()
      restart()
    })
  }
  const follow = ({ key }: StorageEvent) => {
    if (key === CART_KEY) store.dispatch(cartReplaced(loadCart().items))
    // The key is null when everything was deleted
    if (key === SESSION_KEY || key === null) restartWhenIdle()
  }
  window.addEventListener('storage', follow)
  return () => window.removeEventListener('storage', follow)
}
