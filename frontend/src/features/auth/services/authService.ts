import { api } from '@/lib/api'

export type RegisterPayload = {
  firstName: string
  lastName: string
  email: string
  phone: string
  password: string
}

export type LoginPayload = {
  email: string
  password: string
}

export async function register(payload: RegisterPayload) {
  const response = await api.post('/auth/register', payload)
  return response.data
}

export async function login(payload: LoginPayload) {
  const response = await api.post('/auth/login', payload)
  return response.data
}
