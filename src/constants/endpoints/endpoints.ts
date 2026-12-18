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
  CHAT: {
    CONVERSATIONS: "/chat/conversations",
    CONVERSATION: (id: string) => `/chat/conversations/${id}`,
    MESSAGES: (id: string) => `/chat/conversations/${id}/messages`,
    STREAM: (id: string) => `/chat/conversations/${id}/stream`,
    STREAM_FILE: (id: string) => `/chat/conversations/${id}/stream-file`,
    STREAM_IMAGE: (id: string) => `/chat/conversations/${id}/stream-image`,
    REGENERATE: (messageId: string) => `/chat/messages/${messageId}/regenerate`,
  },
  KB: {
    VERSIONS: "/kb/versions",
    VERSION: (id: string) => `/kb/versions/${id}`,
    ACTIVATE_VERSION: (id: string) => `/kb/versions/${id}/activate`,
    DOCUMENTS: (versionId: string) => `/kb/versions/${versionId}/documents`,
    REINDEX_DOCUMENT: (docId: string) => `/kb/documents/${docId}/reindex`,
    DOCUMENT: (docId: string) => `/kb/documents/${docId}`,
    QUERY_PREVIEW: "/kb/query-preview",
  },
  VOICE: {
    LANGUAGES: "/voice/languages",
    SESSIONS: "/voice/sessions",
    SESSION: (id: string) => `/voice/sessions/${id}`,
    TURNS: (id: string) => `/voice/sessions/${id}/turns`,
  },
  ADMIN: {
    USAGE_ANALYTICS: "/admin/analytics/usage",
  },
} as const;
