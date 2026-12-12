import apiClient from "@/constants/endpoints/apiClient";
import { ENDPOINTS } from "@/constants/endpoints/endpoints";
import type {
  AuthUser,
  LoginRequest,
  RegisterRequest,
  TokenResponse,
} from "@/types/auth";

export async function registerUser(data: RegisterRequest): Promise<TokenResponse> {
  const response = await apiClient.post<TokenResponse>(
    ENDPOINTS.AUTH.REGISTER,
    data
  );
  return response.data;
}

export async function loginUser(data: LoginRequest): Promise<TokenResponse> {
  const response = await apiClient.post<TokenResponse>(ENDPOINTS.AUTH.LOGIN, data);
  return response.data;
}

export async function fetchMe(): Promise<AuthUser> {
  const response = await apiClient.get<AuthUser>(ENDPOINTS.AUTH.ME);
  return response.data;
}
