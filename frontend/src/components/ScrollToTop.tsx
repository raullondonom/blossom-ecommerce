import { useEffect } from 'react'
import { useLocation, useNavigationType } from 'react-router-dom'

/** Opens each page from the top. With the Back button the browser restores the position by itself. */
export function ScrollToTop() {
  const { pathname, search } = useLocation()
  const type = useNavigationType()

  useEffect(() => {
    if (type !== 'POP') window.scrollTo(0, 0)
  }, [pathname, search, type])

  return null
}
