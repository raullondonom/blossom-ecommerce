import { searchOf } from './productFilters'

test('ignores the values of the URL that the API would reject', () => {
  const params = new URLSearchParams('name=mug&category=toString&minPrice=-5&maxPrice=1.999&sort=stock&page=0')

  expect(searchOf(params)).toEqual({ name: 'mug', page: 0 })
})

test('accepts a comma for the decimals of a price', () => {
  expect(searchOf(new URLSearchParams('maxPrice=19,99'))).toEqual({ maxPrice: '19.99', page: 0 })
})
