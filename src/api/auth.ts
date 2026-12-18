import { request } from './http'

export interface User {
  id: number
  name: string
  email: string
}

export interface LoginPayload {
  email: string
  password: string
  remember?: boolean
}

export interface RegisterPayload {
  name: string
  email: string
  password: string
  password_confirmation: string
}

export interface UpdateProfilePayload {
  name: string
  email: string
}

export interface UpdatePasswordPayload {
  current_password: string
  password: string
  password_confirmation: string
}

interface UserResponse {
  data: User
}

export async function fetchMe(): Promise<User> {
  return (await request<UserResponse>('GET', '/me')).data
}

export async function login(payload: LoginPayload): Promise<User> {
  return (await request<UserResponse>('POST', '/login', payload)).data
}

export async function register(payload: RegisterPayload): Promise<User> {
  return (await request<UserResponse>('POST', '/register', payload)).data
}

export function logout(): Promise<void> {
  return request<void>('POST', '/logout')
}

export async function updateProfile(payload: UpdateProfilePayload): Promise<User> {
  return (await request<UserResponse>('PUT', '/profile', payload)).data
}

export function updatePassword(payload: UpdatePasswordPayload): Promise<void> {
  return request<void>('PUT', '/profile/password', payload)
}
