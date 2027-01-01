import { apiRequest } from '@/lib/api-client'

export interface LoginRequest {
  email: string
  password: string
}

export interface AuthUser {
  id: number
  full_name: string
  email: string
  role?: string
  avatar_url?: string | null
}

export interface LoginData {
  access_token: string
  token_type: string
  user: AuthUser
}

export interface CommonResponse<T> {
  success: boolean
  message: string
  data: T
}

export async function login(body: LoginRequest): Promise<CommonResponse<LoginData>> {
  return apiRequest<CommonResponse<LoginData>>('/auth/login', {
    method: 'POST',
    body: JSON.stringify(body),
  })
}
