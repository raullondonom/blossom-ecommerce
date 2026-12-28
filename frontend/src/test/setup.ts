import '@testing-library/jest-dom/vitest'

// The simulated browser of the tests has no scroll.
window.scrollTo = vi.fn()
