const EMAIL = /^[^\s@]+@[^\s@]+$/
const MAX_PASSWORD_BYTES = 72

type Errors<T> = { [Field in keyof T]?: string }

function emailError(email: string) {
  if (!email) return 'Enter your email'
  return EMAIL.test(email) ? undefined : 'Enter a valid email'
}

/** The login only checks that something was written: the API decides if it is correct. */
export function validateLogin(values: { email: string; password: string }): Errors<typeof values> {
  return {
    email: emailError(values.email),
    password: values.password ? undefined : 'Enter your password',
  }
}

/** Applies the same limits as the API. */
export function validateRegistration(values: {
  name: string
  email: string
  password: string
}): Errors<typeof values> {
  const { name, email, password } = values
  const errors: Errors<typeof values> = { email: emailError(email) }
  if (!name) errors.name = 'Enter your name'
  else if (name.length > 100) errors.name = 'Use at most 100 characters'

  if (email.length > 254) errors.email = 'Use at most 254 characters'

  if (password.length < 8) errors.password = 'Use at least 8 characters'
  else if (!password.trim()) errors.password = 'Use more than just spaces'
  // The API limits bytes, not characters: accents and emojis use more than one.
  else if (new TextEncoder().encode(password).length > MAX_PASSWORD_BYTES) errors.password = 'The password is too long'
  return errors
}
