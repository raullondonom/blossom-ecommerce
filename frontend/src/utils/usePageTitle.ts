import { useEffect } from 'react'

/** Names the browser tab, so tabs, history and screen readers tell the pages apart. */
export function usePageTitle(title: string) {
  useEffect(() => {
    document.title = `${title} | Blossom Shop`
  }, [title])
}
