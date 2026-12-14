import { describe, expect, it } from "vitest";
import { ENDPOINTS } from "@/constants/endpoints/endpoints";

describe("KB Endpoints", () => {
  it("builds version, document, and query-preview endpoint paths cleanly", () => {
    expect(ENDPOINTS.KB.VERSIONS).toBe("/kb/versions");
    expect(ENDPOINTS.KB.ACTIVATE_VERSION("v1")).toBe("/kb/versions/v1/activate");
    expect(ENDPOINTS.KB.DOCUMENTS("v1")).toBe("/kb/versions/v1/documents");
    expect(ENDPOINTS.KB.REINDEX_DOCUMENT("d1")).toBe("/kb/documents/d1/reindex");
    expect(ENDPOINTS.KB.QUERY_PREVIEW).toBe("/kb/query-preview");
  });
});
