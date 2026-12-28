import { validateRegistration } from './validation'

const valid = { name: 'Ana', email: 'ana@example.com', password: 'secret123' }

test.each([
  ['name', 'n'.repeat(100), 'n'.repeat(101)],
  ['email', `${'a'.repeat(242)}@example.com`, `${'a'.repeat(243)}@example.com`],
  ['email', 'a@b', 'a b@example.com'],
  ['password', '12345678', '1234567'],
  ['password', 'ñ'.repeat(36), 'ñ'.repeat(37)],
  ['password', 'a b c d ', ' '.repeat(8)],
] as const)('%s accepts its limit and rejects what is outside', (field, accepted, rejected) => {
  expect(validateRegistration({ ...valid, [field]: accepted })[field]).toBeUndefined()
  expect(validateRegistration({ ...valid, [field]: rejected })[field]).toBeDefined()
})
