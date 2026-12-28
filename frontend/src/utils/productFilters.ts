import type { ProductSearch } from '../api/products'
import { CATEGORY_LABELS } from './format'

/** Filters as the form shows them. An empty text means that the filter is not used. */
export interface ProductFilters {
  name: string
  category: string
  minPrice: string
  maxPrice: string
  sort: string
}

export const SORT_LABELS = {
  'name,asc': 'Name: A to Z',
  'price,asc': 'Price: low to high',
  'price,desc': 'Price: high to low',
}

export const NO_FILTERS: ProductFilters = { name: '', category: '', minPrice: '', maxPrice: '', sort: '' }
export const MAX_NAME_LENGTH = 150

// Same limits as the API: up to 99999999.99, with at most 2 decimals.
const PRICE = /^\d{1,8}(\.\d{1,2})?$/

/** Reads the filters of the URL. Categories and orders that do not exist are ignored. */
export function filtersOf(params: URLSearchParams): ProductFilters {
  const read = (key: string) => (params.get(key) ?? '').trim()
  // Some phone keyboards only offer a comma for the decimals.
  const readPrice = (key: string) => read(key).replace(',', '.')
  const oneOf = (options: object, value: string) => (Object.keys(options).includes(value) ? value : '')
  return {
    name: read('name').slice(0, MAX_NAME_LENGTH),
    category: oneOf(CATEGORY_LABELS, read('category')),
    minPrice: readPrice('minPrice'),
    maxPrice: readPrice('maxPrice'),
    sort: oneOf(SORT_LABELS, read('sort')),
  }
}

/** Reads the page of the URL, which starts at 1. Anything that is not a page opens the first one. */
export function pageOf(params: URLSearchParams) {
  const page = Number(params.get('page') ?? 1)
  return Number.isInteger(page) && page > 0 ? page : 1
}

export function validateFilters({ minPrice, maxPrice }: ProductFilters) {
  const errors: { minPrice?: string; maxPrice?: string } = {}
  if (minPrice && !PRICE.test(minPrice)) errors.minPrice = 'Enter a price like 19.99'
  if (maxPrice && !PRICE.test(maxPrice)) errors.maxPrice = 'Enter a price like 19.99'
  else if (maxPrice && !errors.minPrice && Number(minPrice) > Number(maxPrice)) {
    errors.maxPrice = 'Must not be lower than the minimum'
  }
  return errors
}

/** Writes the filters that are in use to the URL. Without a page it opens the first one. */
export function toQuery(filters: ProductFilters, page?: number) {
  const query = new URLSearchParams(Object.entries(filters).filter(([, value]) => value))
  if (page) query.set('page', String(page))
  return `?${query}`
}

/** Turns the URL into the request for the API, without the prices that the form marks as wrong. */
export function searchOf(params: URLSearchParams): ProductSearch {
  const filters = filtersOf(params)
  const errors = validateFilters(filters)
  const valid = Object.entries(filters).filter(([key, value]) => value && !(key in errors))
  return { ...Object.fromEntries(valid), page: pageOf(params) - 1 }
}
