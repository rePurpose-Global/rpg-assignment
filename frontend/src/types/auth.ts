export interface AuthUser {
  id: string
  email: string
  createdAt: string
}

export interface AuthPayload {
  token: string
  user: AuthUser
}
