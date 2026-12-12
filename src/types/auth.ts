export type UserRole = "patient" | "admin";

export type PermissionMap = Record<string, boolean>;

export interface AuthUser {
  id: string;
  email: string;
  full_name: string;
  role: UserRole;
  permissions: PermissionMap;
  is_active: boolean;
  created_at: string;
}

export interface RegisterRequest {
  email: string;
  full_name: string;
  password: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface TokenResponse {
  access_token: string;
  token_type: string;
  user: AuthUser;
}
