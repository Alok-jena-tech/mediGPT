import { create } from "zustand";

export type UserRole = "patient" | "admin";

export interface AuthUser {
  id: string;
  email: string;
  role: UserRole;
  isEmailVerified: boolean;
}

interface AuthState {
  accessToken: string | null;
  user: AuthUser | null;
  isInitialized: boolean;
  setAccessToken: (token: string | null) => void;
  setSession: (user: AuthUser, accessToken: string) => void;
  setInitialized: (initialized: boolean) => void;
  clearAuth: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  accessToken: null,
  user: null,
  isInitialized: false,
  setAccessToken: (accessToken) => set({ accessToken }),
  setSession: (user, accessToken) =>
    set({ user, accessToken, isInitialized: true }),
  setInitialized: (isInitialized) => set({ isInitialized }),
  clearAuth: () =>
    set({ accessToken: null, user: null, isInitialized: true }),
}));
