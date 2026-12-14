import apiClient from "@/constants/endpoints/apiClient";
import { ENDPOINTS } from "@/constants/endpoints/endpoints";
import type { KBDocument, KBQueryPreviewResponse, KBVersion } from "@/types/kb";

export async function fetchKBVersions(): Promise<KBVersion[]> {
  const res = await apiClient.get<KBVersion[]>(ENDPOINTS.KB.VERSIONS);
  return res.data;
}

export async function createKBVersion(payload: {
  version_label: string;
  description?: string;
}): Promise<KBVersion> {
  const res = await apiClient.post<KBVersion>(ENDPOINTS.KB.VERSIONS, payload);
  return res.data;
}

export async function activateKBVersion(versionId: string): Promise<KBVersion> {
  const res = await apiClient.post<KBVersion>(
    ENDPOINTS.KB.ACTIVATE_VERSION(versionId)
  );
  return res.data;
}

export async function deleteKBVersion(versionId: string): Promise<void> {
  await apiClient.delete(ENDPOINTS.KB.VERSION(versionId));
}

export async function fetchKBDocuments(
  versionId: string
): Promise<KBDocument[]> {
  const res = await apiClient.get<KBDocument[]>(
    ENDPOINTS.KB.DOCUMENTS(versionId)
  );
  return res.data;
}

export async function uploadKBDocument(params: {
  versionId: string;
  file: File;
  title: string;
  source_name: string;
  category: string;
}): Promise<KBDocument> {
  const form = new FormData();
  form.append("file", params.file);
  form.append("title", params.title);
  form.append("source_name", params.source_name);
  form.append("category", params.category);

  const res = await apiClient.post<KBDocument>(
    ENDPOINTS.KB.DOCUMENTS(params.versionId),
    form,
    {
      headers: { "Content-Type": "multipart/form-data" },
    }
  );
  return res.data;
}

export async function reindexKBDocument(docId: string): Promise<KBDocument> {
  const res = await apiClient.post<KBDocument>(
    ENDPOINTS.KB.REINDEX_DOCUMENT(docId)
  );
  return res.data;
}

export async function deleteKBDocument(docId: string): Promise<void> {
  await apiClient.delete(ENDPOINTS.KB.DOCUMENT(docId));
}

export async function previewKBQuery(payload: {
  query: string;
  version_id?: string | null;
  top_k?: number;
}): Promise<KBQueryPreviewResponse> {
  const res = await apiClient.post<KBQueryPreviewResponse>(
    ENDPOINTS.KB.QUERY_PREVIEW,
    payload
  );
  return res.data;
}
