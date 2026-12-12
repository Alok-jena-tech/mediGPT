export const ENDPOINTS = {
  HEALTH: "/health",
  AUTH: {
    REGISTER: "/auth/register",
    LOGIN: "/auth/login",
    ME: "/auth/me",
    UPDATE_PERMISSIONS: (userId: string) => `/auth/admin/users/${userId}/permissions`,
  },
} as const;
