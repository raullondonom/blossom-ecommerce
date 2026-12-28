import type { Session } from '../types/api'
import { api } from './client'

export async function login(body: { email: string; password: string }) {
  return (await api.post<Session>('/auth/login', body)).data
}

export async function register(body: { name: string; email: string; password: string }) {
  return (await api.post<Session>('/auth/register', body)).data
}
