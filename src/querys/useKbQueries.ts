"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  activateKBVersion,
  createKBVersion,
  deleteKBDocument,
  deleteKBVersion,
  fetchKBDocuments,
  fetchKBVersions,
  previewKBQuery,
  reindexKBDocument,
  uploadKBDocument,
} from "@/apis/kb";
import { toast } from "@/hooks/use-professional-toast";
import { useAuthStore } from "@/store/authStore";

export const KB_VERSIONS_KEY = ["kb-versions"] as const;
export const KB_DOCS_KEY = (versionId: string) =>
  ["kb-documents", versionId] as const;

export function useKBVersionsQuery() {
  const accessToken = useAuthStore((s) => s.accessToken);
  return useQuery({
    queryKey: KB_VERSIONS_KEY,
    queryFn: fetchKBVersions,
    enabled: Boolean(accessToken),
  });
}

export function useKBDocumentsQuery(versionId?: string) {
  const accessToken = useAuthStore((s) => s.accessToken);
  return useQuery({
    queryKey: KB_DOCS_KEY(versionId ?? ""),
    queryFn: () => fetchKBDocuments(versionId!),
    enabled: Boolean(accessToken) && Boolean(versionId),
    refetchInterval: (query) => {
      const docs = query.state.data;
      const hasPending = docs?.some(
        (d) => d.status === "pending" || d.status === "processing"
      );
      return hasPending ? 2500 : false;
    },
  });
}

export function useCreateKBVersionMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createKBVersion,
    onSuccess: (created) => {
      void queryClient.invalidateQueries({ queryKey: KB_VERSIONS_KEY });
      toast.success("KB Version Created", `${created.version_label} is ready for documents.`);
    },
  });
}

export function useActivateKBVersionMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (versionId: string) => activateKBVersion(versionId),
    onSuccess: (activated) => {
      void queryClient.invalidateQueries({ queryKey: KB_VERSIONS_KEY });
      toast.success(
        "Active Version Switched",
        `MediGPT RAG now answers using ${activated.version_label}.`
      );
    },
  });
}

export function useDeleteKBVersionMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (versionId: string) => deleteKBVersion(versionId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: KB_VERSIONS_KEY });
      toast.success("Version Deleted", "KB snapshot and its Pinecone vectors were removed.");
    },
  });
}

export function useUploadKBDocumentMutation(versionId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: uploadKBDocument,
    onSuccess: (doc) => {
      void queryClient.invalidateQueries({ queryKey: KB_DOCS_KEY(versionId) });
      void queryClient.invalidateQueries({ queryKey: KB_VERSIONS_KEY });
      toast.info(
        "Upload Queued",
        `${doc.title} is being chunked and indexed into Pinecone.`
      );
    },
  });
}

export function useReindexKBDocumentMutation(versionId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (docId: string) => reindexKBDocument(docId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: KB_DOCS_KEY(versionId) });
      toast.info("Re-indexing Started", "Document is queued for re-embedding.");
    },
  });
}

export function useDeleteKBDocumentMutation(versionId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (docId: string) => deleteKBDocument(docId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: KB_DOCS_KEY(versionId) });
      void queryClient.invalidateQueries({ queryKey: KB_VERSIONS_KEY });
      toast.success("Document Deleted", "Removed from KB and Pinecone.");
    },
  });
}

export function usePreviewKBQueryMutation() {
  return useMutation({
    mutationFn: previewKBQuery,
  });
}
