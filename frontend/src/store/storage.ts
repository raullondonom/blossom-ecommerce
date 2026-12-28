import type { AppStore, RootState } from './index'

/** Reads a saved value. A damaged value or a blocked storage counts as nothing saved. */
export function readSaved(key: string): unknown {
  try {
    return JSON.parse(localStorage.getItem(key) ?? 'null')
  } catch {
    return null
  }
}

/** Saves one part of the state now and every time it changes. A null value removes it. */
export function persist(store: AppStore, key: string, select: (state: RootState) => unknown) {
  let saved: unknown
  const save = () => {
    const value = select(store.getState())
    if (value === saved) return
    saved = value
    try {
      if (value === null) localStorage.removeItem(key)
      else localStorage.setItem(key, JSON.stringify(value))
    } catch {
      // Without storage the application still works, but a reload loses the value.
    }
  }
  save()
  return store.subscribe(save)
}
