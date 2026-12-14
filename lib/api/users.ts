import { apiRequest } from '@/lib/api-client'
import type { CommonResponse } from '@/lib/api/auth'

export interface RegisterRequest {
  full_name: string
  email: string
  password: string
}

export interface ProfileData {
  id: number
  full_name: string
  email: string
}

export async function registerUser(
  body: RegisterRequest
): Promise<CommonResponse<{ full_name: string; email: string }>> {
  return apiRequest<CommonResponse<{ full_name: string; email: string }>>('/users/register', {
    method: 'POST',
    body: JSON.stringify(body),
  })
}

export async function getProfile(token: string): Promise<CommonResponse<ProfileData>> {
  return apiRequest<CommonResponse<ProfileData>>('/users/profile', {
    method: 'GET',
    token,
  })
}
