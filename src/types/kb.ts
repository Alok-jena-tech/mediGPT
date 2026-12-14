export interface KBVersion {
  id: string;
  version_label: string;
  description: string | null;
  status: "draft" | "active" | "archived" | string;
  pinecone_namespace: string;
  is_active: boolean;
  document_count: number;
  indexed_count: number;
  created_at: string;
  activated_at: string | null;
}

export interface KBDocument {
  id: string;
  version_id: string;
  title: string;
  source_name: string;
  category: string;
  filename: string;
  file_size_bytes: number;
  status: "pending" | "processing" | "indexed" | "failed" | string;
  chunk_count: number;
  error_message: string | null;
  created_at: string;
  indexed_at: string | null;
}

export interface KBQueryMatch {
  index: number;
  document_id?: string | null;
  document_title: string;
  source_name: string;
  category?: string | null;
  page?: number | null;
  score: number;
  snippet: string;
}

export interface KBQueryPreviewResponse {
  version_id: string | null;
  version_label: string | null;
  namespace: string | null;
  matches: KBQueryMatch[];
}
