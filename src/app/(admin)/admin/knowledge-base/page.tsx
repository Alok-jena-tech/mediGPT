"use client";

import React, { useMemo, useState } from "react";
import {
  BookOpen,
  CheckCircle2,
  Database,
  FileText,
  Layers,
  Loader2,
  Plus,
  RefreshCw,
  Search,
  ShieldAlert,
  Trash2,
  Upload,
} from "lucide-react";
import { AdminShell } from "@/components/custom/common/AdminShell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useProfessionalToast } from "@/hooks/use-professional-toast";
import { useConfirmation } from "@/hooks/useConfirmation";
import { Can } from "@/lib/auth/Can";
import { cn } from "@/lib/utils";
import {
  useActivateKBVersionMutation,
  useCreateKBVersionMutation,
  useDeleteKBDocumentMutation,
  useDeleteKBVersionMutation,
  useKBDocumentsQuery,
  useKBVersionsQuery,
  usePreviewKBQueryMutation,
  useReindexKBDocumentMutation,
  useUploadKBDocumentMutation,
} from "@/querys/useKbQueries";
import type { KBDocument, KBVersion } from "@/types/kb";

const CATEGORIES = [
  "Clinical Guidelines",
  "Pharmacology",
  "Lab Reference",
  "Preventive Care",
] as const;

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function StatusBadge({ doc }: { doc: KBDocument }) {
  if (doc.status === "indexed") {
    return (
      <Badge variant="success" className="gap-1">
        <CheckCircle2 className="h-3 w-3" />
        Indexed ({doc.chunk_count} chunks)
      </Badge>
    );
  }
  if (doc.status === "processing" || doc.status === "pending") {
    return (
      <Badge className="gap-1 bg-amber-50 text-amber-800 border-amber-200">
        <Loader2 className="h-3 w-3 animate-spin" />
        {doc.status === "pending" ? "Queued" : "Indexing..."}
      </Badge>
    );
  }
  return (
    <Badge className="bg-red-50 text-red-700 border-red-200">
      Failed
    </Badge>
  );
}

export default function AdminKnowledgeBasePage() {
  const { toast } = useProfessionalToast();
  const { confirm } = useConfirmation();

  const { data: versions = [], isLoading: loadingVersions } =
    useKBVersionsQuery();
  const createVersion = useCreateKBVersionMutation();
  const activateVersion = useActivateKBVersionMutation();
  const deleteVersion = useDeleteKBVersionMutation();
  const previewQuery = usePreviewKBQueryMutation();

  const [explicitVersionId, setExplicitVersionId] = useState<string | null>(
    null
  );
  const selectedVersion = useMemo(() => {
    if (versions.length === 0) return null;
    if (explicitVersionId) {
      const found = versions.find((v) => v.id === explicitVersionId);
      if (found) return found;
    }
    return versions.find((v) => v.is_active) ?? versions[0];
  }, [versions, explicitVersionId]);

  const activeVersionId = selectedVersion?.id ?? "";
  const { data: documents = [], isLoading: loadingDocs } =
    useKBDocumentsQuery(selectedVersion?.id);
  const uploadDoc = useUploadKBDocumentMutation(activeVersionId);
  const reindexDoc = useReindexKBDocumentMutation(activeVersionId);
  const deleteDoc = useDeleteKBDocumentMutation(activeVersionId);

  // New version form
  const [versionLabel, setVersionLabel] = useState("");
  const [versionDescription, setVersionDescription] = useState("");

  // Upload document form
  const [fileInputKey, setFileInputKey] = useState(0);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [docTitle, setDocTitle] = useState("");
  const [sourceName, setSourceName] = useState("WHO / Clinical Guideline");
  const [category, setCategory] = useState<string>(CATEGORIES[0]);

  // Query preview
  const [testQuery, setTestQuery] = useState("");

  const handleCreateVersion = async (e: React.FormEvent) => {
    e.preventDefault();
    const label = versionLabel.trim();
    if (!label) return;
    const created = await createVersion.mutateAsync({
      version_label: label,
      description: versionDescription.trim() || undefined,
    });
    setVersionLabel("");
    setVersionDescription("");
    setExplicitVersionId(created.id);
  };

  const handleDeleteVersion = (v: KBVersion) => {
    confirm({
      title: `Delete KB "${v.version_label}"?`,
      message:
        "This permanently deletes all uploaded files in this snapshot and clears its Pinecone namespace.",
      confirmText: "Delete Version",
      onConfirm: async () => {
        await deleteVersion.mutateAsync(v.id);
        if (explicitVersionId === v.id) {
          setExplicitVersionId(null);
        }
      },
    });
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null;
    setSelectedFile(file);
    if (file && !docTitle.trim()) {
      const cleanName = file.name.replace(/\.[^/.]+$/, "").replace(/[_-]+/g, " ");
      setDocTitle(cleanName);
    }
  };

  const handleUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedVersion) return;
    if (!selectedFile) {
      toast.warning("Select a file", "Choose a .pdf, .txt, or .md guideline file.");
      return;
    }

    await uploadDoc.mutateAsync({
      versionId: selectedVersion.id,
      file: selectedFile,
      title: docTitle.trim() || selectedFile.name,
      source_name: sourceName.trim() || "Medical Guideline",
      category,
    });

    setSelectedFile(null);
    setDocTitle("");
    setFileInputKey((k) => k + 1);
  };

  const handleDeleteDoc = (doc: KBDocument) => {
    confirm({
      title: `Remove "${doc.title}"?`,
      message: "Its embeddings will also be deleted from Pinecone.",
      confirmText: "Delete Document",
      onConfirm: async () => {
        await deleteDoc.mutateAsync(doc.id);
      },
    });
  };

  const handlePreviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const q = testQuery.trim();
    if (q.length < 2) return;
    await previewQuery.mutateAsync({
      query: q,
      version_id: selectedVersion?.id ?? null,
      top_k: 4,
    });
  };

  return (
    <AdminShell
      title="Knowledge Base & RAG"
      subtitle="Manage medical guideline snapshots, Hugging Face embeddings, and Pinecone indexing."
    >
      <Can
        permission="kb:manage"
            fallback={
              <Card className="border-dashed border-amber-300 bg-amber-50/70">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-amber-900">
                    <ShieldAlert className="h-5 w-5" />
                    Missing Permission
                  </CardTitle>
                  <CardDescription className="text-amber-800">
                    You need <code>kb:manage: true</code> in your admin permissions
                    to upload or activate Medical Knowledge Base versions.
                  </CardDescription>
                </CardHeader>
              </Card>
            }
          >
            <div className="grid gap-6 lg:grid-cols-12">
              {/* Left Column: KB Versions */}
              <div className="lg:col-span-4 space-y-4">
                <Card className="card-elevated">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-base">
                      <Layers className="h-4 w-4 text-emerald-600" />
                      Create KB Version
                    </CardTitle>
                    <CardDescription>
                      Each version gets its own isolated Pinecone namespace for safe
                      rollouts &amp; rollback.
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <form onSubmit={handleCreateVersion} className="space-y-3">
                      <div className="space-y-1">
                        <Label htmlFor="kb-label">Version Label</Label>
                        <Input
                          id="kb-label"
                          placeholder="e.g. v1.0 — Diabetes & Heart"
                          value={versionLabel}
                          onChange={(e) => setVersionLabel(e.target.value)}
                          required
                        />
                      </div>
                      <div className="space-y-1">
                        <Label htmlFor="kb-desc">Notes (optional)</Label>
                        <Input
                          id="kb-desc"
                          placeholder="WHO / ADA 2025 clinical PDFs"
                          value={versionDescription}
                          onChange={(e) => setVersionDescription(e.target.value)}
                        />
                      </div>
                      <Button
                        type="submit"
                        disabled={!versionLabel.trim() || createVersion.isPending}
                        className="w-full gap-1.5 bg-emerald-600 hover:bg-emerald-700"
                      >
                        {createVersion.isPending ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <Plus className="h-4 w-4" />
                        )}
                        Create Draft Version
                      </Button>
                    </form>
                  </CardContent>
                </Card>

                <Card className="card-elevated">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-base">
                      <Database className="h-4 w-4 text-emerald-600" />
                      Knowledge Base Versions
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2.5">
                    {loadingVersions ? (
                      <div className="flex items-center gap-2 py-6 text-sm text-slate-500">
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Loading versions...
                      </div>
                    ) : versions.length === 0 ? (
                      <p className="text-sm text-slate-500">
                        No KB versions yet. Create your first draft above!
                      </p>
                    ) : (
                      versions.map((v) => {
                        const isSelected = selectedVersion?.id === v.id;
                        return (
                          <div
                            key={v.id}
                            onClick={() => setExplicitVersionId(v.id)}
                            className={cn(
                              "cursor-pointer rounded-xl border p-3 transition-all",
                              isSelected
                                ? "border-emerald-400 bg-emerald-50/50 shadow-xs"
                                : "border-slate-200 bg-white hover:border-slate-300"
                            )}
                          >
                            <div className="flex items-start justify-between gap-2">
                              <div className="min-w-0">
                                <p className="truncate font-semibold text-sm text-slate-900">
                                  {v.version_label}
                                </p>
                                {v.description && (
                                  <p className="truncate text-xs text-slate-500">
                                    {v.description}
                                  </p>
                                )}
                              </div>
                              <Badge
                                variant={
                                  v.is_active
                                    ? "success"
                                    : v.status === "archived"
                                      ? "outline"
                                      : "secondary"
                                }
                              >
                                {v.is_active ? "Active" : v.status}
                              </Badge>
                            </div>

                            <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
                              <span>
                                {v.indexed_count}/{v.document_count} docs indexed
                              </span>
                              <code className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px]">
                                {v.pinecone_namespace}
                              </code>
                            </div>

                            <div
                              className="mt-2.5 flex items-center gap-2"
                              onClick={(e) => e.stopPropagation()}
                            >
                              {!v.is_active && (
                                <Button
                                  type="button"
                                  size="sm"
                                  variant="outline"
                                  disabled={
                                    v.indexed_count === 0 || activateVersion.isPending
                                  }
                                  title={
                                    v.indexed_count === 0
                                      ? "Upload and index at least 1 document first"
                                      : "Switch live RAG chat to this version"
                                  }
                                  onClick={() => activateVersion.mutate(v.id)}
                                  className="h-7 flex-1 text-xs border-emerald-300 text-emerald-700 hover:bg-emerald-50"
                                >
                                  {v.indexed_count === 0
                                    ? "Index a doc to activate"
                                    : "Activate Version"}
                                </Button>
                              )}
                              <Button
                                type="button"
                                size="sm"
                                variant="ghost"
                                disabled={
                                  (v.is_active && v.indexed_count > 0) ||
                                  deleteVersion.isPending
                                }
                                title={
                                  v.is_active && v.indexed_count > 0
                                    ? "Switch to another version before deleting"
                                    : "Delete version"
                                }
                                onClick={() => handleDeleteVersion(v)}
                                className="h-7 px-2 text-xs text-slate-500 hover:text-red-600"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </Button>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </CardContent>
                </Card>
              </div>

              {/* Right Column: Selected Version Documents & Retrieval Tester */}
              <div className="lg:col-span-8 space-y-6">
                {!selectedVersion ? (
                  <Card className="card-elevated">
                    <CardContent className="py-16 text-center text-sm text-slate-500">
                      Create and select a Knowledge Base version on the left to upload
                      medical guidelines.
                    </CardContent>
                  </Card>
                ) : (
                  <>
                    {/* Upload Form */}
                    <Card className="card-elevated">
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-base">
                          <Upload className="h-4 w-4 text-emerald-600" />
                          Upload Guideline into “{selectedVersion.version_label}”
                        </CardTitle>
                        <CardDescription>
                          Supports <code>.pdf</code>, <code>.txt</code>, and{" "}
                          <code>.md</code> up to 15 MB. Files are split by page,
                          embedded locally via Hugging Face, and upserted to Pinecone.
                        </CardDescription>
                      </CardHeader>
                      <CardContent>
                        <form onSubmit={handleUploadSubmit} className="space-y-4">
                          <div className="grid gap-3 sm:grid-cols-2">
                            <div className="space-y-1 sm:col-span-2">
                              <Label htmlFor="kb-file">Guideline File</Label>
                              <Input
                                key={fileInputKey}
                                id="kb-file"
                                type="file"
                                accept=".pdf,.txt,.md"
                                onChange={handleFileChange}
                              />
                            </div>

                            <div className="space-y-1">
                              <Label htmlFor="doc-title">Document Title</Label>
                              <Input
                                id="doc-title"
                                placeholder="e.g. ADA Glycemic Targets 2025"
                                value={docTitle}
                                onChange={(e) => setDocTitle(e.target.value)}
                                required
                              />
                            </div>

                            <div className="space-y-1">
                              <Label htmlFor="doc-source">Source Organization</Label>
                              <Input
                                id="doc-source"
                                placeholder="e.g. WHO / ADA / NIH"
                                value={sourceName}
                                onChange={(e) => setSourceName(e.target.value)}
                              />
                            </div>

                            <div className="space-y-1 sm:col-span-2">
                              <Label htmlFor="doc-category">Category</Label>
                              <select
                                id="doc-category"
                                value={category}
                                onChange={(e) => setCategory(e.target.value)}
                                className="flex h-9 w-full rounded-md border border-input bg-white px-3 py-1 text-sm shadow-xs focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                              >
                                {CATEGORIES.map((cat) => (
                                  <option key={cat} value={cat}>
                                    {cat}
                                  </option>
                                ))}
                              </select>
                            </div>
                          </div>

                          <Button
                            type="submit"
                            disabled={!selectedFile || uploadDoc.isPending}
                            className="gap-2 bg-emerald-600 hover:bg-emerald-700"
                          >
                            {uploadDoc.isPending ? (
                              <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                              <Upload className="h-4 w-4" />
                            )}
                            Upload &amp; Index into Pinecone
                          </Button>
                        </form>
                      </CardContent>
                    </Card>

                    {/* Documents Table */}
                    <Card className="card-elevated">
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-base">
                          <FileText className="h-4 w-4 text-emerald-600" />
                          Documents in {selectedVersion.version_label}
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        {loadingDocs ? (
                          <div className="flex items-center gap-2 py-6 text-sm text-slate-500">
                            <Loader2 className="h-4 w-4 animate-spin" />
                            Loading documents...
                          </div>
                        ) : documents.length === 0 ? (
                          <p className="text-sm text-slate-500">
                            No documents uploaded to this version yet.
                          </p>
                        ) : (
                          documents.map((doc) => (
                            <div
                              key={doc.id}
                              className="flex flex-col gap-2 rounded-xl border border-slate-200 bg-white p-3.5 sm:flex-row sm:items-center sm:justify-between"
                            >
                              <div className="min-w-0 space-y-1">
                                <div className="flex flex-wrap items-center gap-2">
                                  <p className="font-semibold text-sm text-slate-900 truncate">
                                    {doc.title}
                                  </p>
                                  <StatusBadge doc={doc} />
                                </div>
                                <p className="text-xs text-slate-500">
                                  {doc.source_name} • {doc.category} • {doc.filename} (
                                  {formatBytes(doc.file_size_bytes)})
                                </p>
                                {doc.error_message && (
                                  <p className="rounded bg-red-50 px-2 py-1 text-xs text-red-700">
                                    {doc.error_message}
                                  </p>
                                )}
                              </div>

                              <div className="flex shrink-0 items-center gap-1.5">
                                <Button
                                  type="button"
                                  variant="outline"
                                  size="sm"
                                  disabled={
                                    reindexDoc.isPending ||
                                    doc.status === "processing"
                                  }
                                  onClick={() => reindexDoc.mutate(doc.id)}
                                  className="h-8 gap-1 text-xs"
                                >
                                  <RefreshCw className="h-3.5 w-3.5" />
                                  Reindex
                                </Button>
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="sm"
                                  disabled={deleteDoc.isPending}
                                  onClick={() => handleDeleteDoc(doc)}
                                  className="h-8 px-2 text-slate-500 hover:text-red-600"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </div>
                            </div>
                          ))
                        )}
                      </CardContent>
                    </Card>

                    {/* RAG Retrieval Preview */}
                    <Card className="card-elevated">
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-base">
                          <Search className="h-4 w-4 text-emerald-600" />
                          Test RAG Retrieval ({selectedVersion.version_label})
                        </CardTitle>
                        <CardDescription>
                          Preview which medical chunks and similarity scores Pinecone
                          returns before activating this version for patients.
                        </CardDescription>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <form
                          onSubmit={handlePreviewSubmit}
                          className="flex flex-col gap-2 sm:flex-row"
                        >
                          <Input
                            placeholder="e.g. What is a normal HbA1c level?"
                            value={testQuery}
                            onChange={(e) => setTestQuery(e.target.value)}
                            className="flex-1"
                          />
                          <Button
                            type="submit"
                            disabled={
                              testQuery.trim().length < 2 || previewQuery.isPending
                            }
                            variant="outline"
                            className="gap-1.5 border-emerald-300 text-emerald-700 hover:bg-emerald-50"
                          >
                            {previewQuery.isPending ? (
                              <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                              <BookOpen className="h-4 w-4" />
                            )}
                            Search Chunks
                          </Button>
                        </form>

                        {previewQuery.data && (
                          <div className="space-y-2.5">
                            {previewQuery.data.matches.length === 0 ? (
                              <p className="text-xs text-slate-500">
                                No matching chunks found in this KB version yet.
                              </p>
                            ) : (
                              previewQuery.data.matches.map((m) => (
                                <div
                                  key={`${m.index}-${m.document_title}`}
                                  className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 text-xs space-y-1"
                                >
                                  <div className="flex flex-wrap items-center justify-between gap-2">
                                    <span className="font-semibold text-slate-900">
                                      [{m.index}] {m.document_title}
                                    </span>
                                    <Badge variant="success">
                                      {Math.round(m.score * 100)}% match
                                      {m.page ? ` • p.${m.page}` : ""}
                                    </Badge>
                                  </div>
                                  <p className="text-slate-600 leading-relaxed">
                                    {m.snippet}
                                  </p>
                                </div>
                              ))
                            )}
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  </>
                )}
              </div>
            </div>
          </Can>
    </AdminShell>
  );
}
