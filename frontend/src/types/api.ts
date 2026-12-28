export interface User {
  id: number
  name: string
  email: string
  role: 'CUSTOMER' | 'ADMIN'
}

/** Response of login and registration. The application keeps it as the current session. */
export interface Session {
  token: string
  expiresAt: string
  user: User
}
