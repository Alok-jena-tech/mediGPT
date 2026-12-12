export const ENDPOINTS = {
  HEALTH: "/health",
  AUTH: {
    REGISTER: "/auth/register",
    LOGIN: "/auth/login",
    ME: "/auth/me",
    UPDATE_PERMISSIONS: (userId: string) => `/auth/admin/users/${userId}/permissions`,
  },
  PATIENT: {
    PROFILE: "/patient/profile",
    MEMORY_PREFERENCE: "/patient/memory-preference",
  },
} as const;
